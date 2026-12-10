<?php

namespace app\api\service;

use think\facade\Db;
use think\facade\Log;

/**
 * 提现打款服务
 *
 * 状态约定（cd_withdraw_apply）：
 *  pay_status     0待审核 1已发放 2已拒绝 3待打款（审核通过但未完成转账）
 *  transfer_status 0未发起 1打款中/待用户确认 2成功 3失败
 *
 * 设计要点：
 *  1. 先原子占位 transfer_status=1，避免并发/重复点击导致重复调用微信；
 *  2. 微信转账以 withdraw_apply_no 作为 out_bill_no，重试沿用同一单号，
 *     微信侧按单号幂等，不会重复出款；
 *  3. 微信未成功（含缺凭据、网络失败、处理中）一律不写 pay_status=1，
 *     保持待打款并记录 transfer_error，便于后台重试。
 */
class WithdrawService
{
    public const PAY_PENDING       = 0;
    public const PAY_PAID          = 1;
    public const PAY_REJECTED      = 2;
    public const PAY_WAIT_TRANSFER = 3;

    public const TRANSFER_NONE       = 0;
    public const TRANSFER_PROCESSING = 1;
    public const TRANSFER_SUCCESS    = 2;
    public const TRANSFER_FAILED     = 3;

    /** 打款中锁定时长（秒）：超过后允许重试，避免进程中断后永久卡死 */
    private const RETRY_LOCK_SECONDS = 60;

    /**
     * 审核通过并打款
     *
     * @param int[] $ids
     * @return array{success: array<int,array{id:int,msg:string}>, failed: array<int,array{id:int,msg:string}>}
     */
    public function approve(array $ids): array
    {
        $success = [];
        $failed  = [];

        foreach (array_unique(array_filter(array_map('intval', $ids))) as $id) {
            try {
                $success[] = ['id' => $id, 'msg' => $this->transferOne($id)];
            } catch (\Throwable $e) {
                $failed[] = ['id' => $id, 'msg' => $e->getMessage()];
            }
        }

        return ['success' => $success, 'failed' => $failed];
    }

    /**
     * 单笔打款（含重试）
     */
    private function transferOne(int $id): string
    {
        $apply = Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->find();
        if (!$apply) {
            throw new \Exception('提现申请不存在');
        }

        $appId = (int) ($apply['app_id'] ?? 0);
        if ($appId <= 0) {
            throw new \Exception('提现申请缺少应用归属，不能打款');
        }
        if (!AppWechatConfig::withdrawEnabled($appId)) {
            throw new \Exception('该应用未开通提现');
        }

        $payStatus = (int) $apply['pay_status'];
        if ($payStatus === self::PAY_PAID) {
            return '已打款，无需重复操作';
        }
        if ($payStatus === self::PAY_REJECTED) {
            throw new \Exception('申请已拒绝，不能打款');
        }
        if ($payStatus !== self::PAY_PENDING && $payStatus !== self::PAY_WAIT_TRANSFER) {
            throw new \Exception('当前状态不可打款');
        }

        if ((int) $apply['pay_type'] !== 1) {
            $msg = '仅支持微信零钱自动打款，支付宝提现请人工处理';
            $this->markWaitTransfer($id, $msg);
            throw new \Exception($msg);
        }

        $user = Db::name('user')->where('user_id', (int) $apply['user_id'])->find();
        if (!$user || empty($user['openid'])) {
            $msg = '用户缺少微信 openid，无法打款';
            $this->markWaitTransfer($id, $msg);
            throw new \Exception($msg);
        }
        if (isset($user['app_id']) && (int) $user['app_id'] !== $appId) {
            $msg = '提现用户与申请所属应用不一致，已拒绝打款';
            $this->markWaitTransfer($id, $msg);
            throw new \Exception($msg);
        }

        $amount = (int) round(((float) $apply['real_money']) * 100);
        if ($amount <= 0) {
            $msg = '打款金额必须大于 0';
            $this->markWaitTransfer($id, $msg);
            throw new \Exception($msg);
        }

        // 原子占位：未发起/失败可认领；「打款中」需超过锁定时长才允许重试，
        // 既防止并发/重复点击，又保证进程中断后能恢复。
        $staleAt = time() - self::RETRY_LOCK_SECONDS;
        $claimed = Db::name('withdraw_apply')
            ->where('withdraw_apply_id', $id)
            ->whereIn('pay_status', [self::PAY_PENDING, self::PAY_WAIT_TRANSFER])
            ->whereRaw(
                '(transfer_status IN (' . self::TRANSFER_NONE . ',' . self::TRANSFER_FAILED . ')'
                . ' OR (transfer_status = ' . self::TRANSFER_PROCESSING . ' AND update_time <= ?))',
                [$staleAt]
            )
            ->update([
                'transfer_status'   => self::TRANSFER_PROCESSING,
                'transfer_error'    => '',
                'transfer_attempts' => Db::raw('transfer_attempts + 1'),
                'update_time'       => time(),
            ]);

        if (!$claimed) {
            $fresh = Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->find();
            if ($fresh && (int) $fresh['pay_status'] === self::PAY_PAID) {
                return '已打款，无需重复操作';
            }
            throw new \Exception('该提现正在打款中，请稍后刷新重试');
        }

        $outBillNo = (string) $apply['withdraw_apply_no'];

        try {
            $res = (new WechatPayService($appId))->transfer(
                (string) $user['openid'],
                $amount,
                $outBillNo,
                '佣金提现'
            );
        } catch (\Throwable $e) {
            $msg = mb_substr($e->getMessage(), 0, 250);
            Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->update([
                'pay_status'      => self::PAY_WAIT_TRANSFER,
                'transfer_status' => self::TRANSFER_FAILED,
                'transfer_error'  => $msg,
                'update_time'     => time(),
            ]);
            Log::error('提现打款失败 #' . $id . '：' . $e->getMessage());

            throw new \Exception('打款失败：' . $msg);
        }

        return $this->applyTransferResult($id, $apply, $res);
    }

    /**
     * 根据微信返回状态落库
     */
    private function applyTransferResult(int $id, array $apply, array $res): string
    {
        $state  = strtoupper((string) ($res['state'] ?? ''));
        $billNo = (string) ($res['transfer_bill_no'] ?? $apply['withdraw_apply_no']);

        $base = [
            'transfer_no' => $billNo,
            'update_time' => time(),
        ];

        if ($state === 'SUCCESS') {
            Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->update($base + [
                'pay_status'      => self::PAY_PAID,
                'transfer_status' => self::TRANSFER_SUCCESS,
                'transfer_time'   => time(),
                'transfer_error'  => '',
            ]);

            return '打款成功';
        }

        if (in_array($state, ['FAIL', 'CANCELLED'], true)) {
            $msg = '微信转账失败：状态 ' . $state;
            Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->update($base + [
                'pay_status'      => self::PAY_WAIT_TRANSFER,
                'transfer_status' => self::TRANSFER_FAILED,
                'transfer_error'  => $msg,
            ]);

            throw new \Exception($msg);
        }

        // ACCEPTED / PROCESSING / WAIT_USER_CONFIRM / TRANSFERING 等：已受理但未到账
        $msg = '微信转账已受理，当前状态：' . ($state !== '' ? $state : '未知') . '，待确认/到账后可重试同步';
        Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->update($base + [
            'pay_status'      => self::PAY_WAIT_TRANSFER,
            'transfer_status' => self::TRANSFER_PROCESSING,
            'transfer_error'  => $msg,
        ]);

        return $msg;
    }

    /**
     * 查询同步单笔转账状态（后台手动 / 懒同步）
     * 处理中（WAIT_USER_CONFIRM 等）保持 transfer_status=1，不写成功
     */
    public function syncStatus(int $id): string
    {
        $apply = Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->find();
        if (!$apply) {
            throw new \Exception('提现申请不存在');
        }
        if ((int) $apply['pay_status'] === self::PAY_PAID) {
            return '已打款，无需同步';
        }
        if ((int) $apply['transfer_status'] === self::TRANSFER_NONE) {
            throw new \Exception('尚未发起转账，无法同步');
        }

        $appId = (int) ($apply['app_id'] ?? 0);
        if ($appId <= 0) {
            throw new \Exception('提现申请缺少应用归属');
        }

        try {
            $res = (new WechatPayService($appId))->queryTransfer((string) $apply['withdraw_apply_no']);
        } catch (\Throwable $e) {
            $msg = mb_substr('同步失败：' . $e->getMessage(), 0, 250);
            Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->update([
                'transfer_error' => $msg,
                'update_time'    => time(),
            ]);
            throw new \Exception($msg);
        }

        return $this->applyTransferResult($id, $apply, $res);
    }

    /** 记录待打款原因（未发起微信时） */
    private function markWaitTransfer(int $id, string $msg): void
    {
        Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->update([
            'pay_status'      => self::PAY_WAIT_TRANSFER,
            'transfer_error'  => mb_substr($msg, 0, 250),
            'update_time'     => time(),
        ]);
    }
}
