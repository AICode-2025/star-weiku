<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use app\api\service\WithdrawService;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 提现申请（后台）
 *
 * 审核通过（pay_status=1）不再直接改状态，统一走 WithdrawService 真实打款：
 *  - 成功才置已发放；
 *  - 缺凭据/失败/微信处理中一律保持待打款（pay_status=3）并记录原因，可重试。
 */
class WithdrawApply extends AdminCrud
{
    protected $table = 'withdraw_apply';
    protected $pk = 'withdraw_apply_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,u.headimg';
    protected $searchFields = ['pay_status', 'pay_type'];
    protected $likeFields = ['withdraw_apply_no', 'alipay_account', 'wx_realname', 'ali_realname'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.withdraw_apply_id desc';
    protected $fieldMap = [
        'createtime' => 'create_time',
        'updatetime' => 'update_time',
    ];
    protected $exportTitles = [
        'withdraw_apply_no' => '申请单号',
        'nickname'          => '用户',
        'apply_money'       => '申请金额',
        'fee'               => '手续费',
        'real_money'        => '到账金额',
        'pay_type'          => '提现方式',
        'pay_status'        => '状态',
        'createtime'        => '申请时间',
    ];

    /** 编辑保存 */
    public function update()
    {
        return $this->isApproveRequest() ? $this->approveRequest() : parent::update();
    }

    /** 单字段更新（含重试打款/同步状态，复用 updateExt 免新增权限节点） */
    public function updateExt()
    {
        if ($this->isSyncRequest()) {
            return $this->syncRequest();
        }

        return $this->isApproveRequest() ? $this->approveRequest() : parent::updateExt();
    }

    /** 批量审核 / 批量同步状态 */
    public function batupdate()
    {
        if ($this->isSyncRequest()) {
            return $this->syncRequest();
        }

        return $this->isApproveRequest() ? $this->approveRequest() : parent::batupdate();
    }

    /** 是否提交了「同步转账状态」 */
    private function isSyncRequest(): bool
    {
        return (int) $this->request->param('sync_status', 0) === 1;
    }

    /** 是否提交了「审核通过」 */
    private function isApproveRequest(): bool
    {
        $post = $this->request->post();

        return array_key_exists('pay_status', $post) && (int) $post['pay_status'] === WithdrawService::PAY_PAID;
    }

    /** 审核通过：逐笔真实打款，失败返回明确错误并保持待打款 */
    private function approveRequest()
    {
        $raw = (string) $this->request->param($this->pk, '');
        $ids = array_values(array_filter(array_map('intval', explode(',', $raw))));
        if (!$ids) {
            throw new ValidateException('缺少 ' . $this->pk);
        }

        // 只允许操作当前应用的提现单，跨应用 ID 直接视为无权限
        $ids = Db::name('withdraw_apply')
            ->where('app_id', AppContext::id())
            ->whereIn('withdraw_apply_id', $ids)
            ->column('withdraw_apply_id');
        if (!$ids) {
            throw new ValidateException('数据不存在或不属于当前应用');
        }

        $res = (new WithdrawService())->approve($ids);

        $msg = '打款成功 ' . count($res['success']) . ' 笔';
        if ($res['failed']) {
            $details = [];
            foreach ($res['failed'] as $item) {
                $details[] = '#' . $item['id'] . ' ' . $item['msg'];
            }
            $msg .= '，失败 ' . count($res['failed']) . ' 笔：' . implode('；', $details);

            return json([
                'status' => (int) config('my.errorCode'),
                'msg'    => $msg,
                'data'   => $res,
            ]);
        }

        return json(['status' => 200, 'msg' => $msg, 'data' => $res]);
    }

    /**
     * 同步转账状态：仅「打款中」记录可同步，逐笔返回可读原因
     *
     * 复用 updateExt / batupdate 权限节点，跨应用 ID 一律视为无权限。
     */
    private function syncRequest()
    {
        $raw = (string) $this->request->param($this->pk, '');
        $ids = array_values(array_filter(array_map('intval', explode(',', $raw))));
        if (!$ids) {
            throw new ValidateException('缺少 ' . $this->pk);
        }

        // 只允许操作当前应用的提现单，跨应用 ID 直接视为无权限
        $ids = Db::name('withdraw_apply')
            ->where('app_id', AppContext::id())
            ->whereIn('withdraw_apply_id', $ids)
            ->column('withdraw_apply_id');
        if (!$ids) {
            throw new ValidateException('数据不存在或不属于当前应用');
        }

        $service = new WithdrawService();
        $success = [];
        $failed  = [];

        foreach ($ids as $id) {
            $row = Db::name('withdraw_apply')->where('withdraw_apply_id', $id)->find();
            if (!$row
                || (int) $row['pay_status'] !== WithdrawService::PAY_WAIT_TRANSFER
                || (int) $row['transfer_status'] !== WithdrawService::TRANSFER_PROCESSING) {
                $failed[] = ['id' => (int) $id, 'msg' => '当前不是「打款中」，无需同步'];
                continue;
            }

            try {
                $success[] = ['id' => (int) $id, 'msg' => $service->syncStatus((int) $id)];
            } catch (\Throwable $e) {
                $failed[] = ['id' => (int) $id, 'msg' => $e->getMessage()];
            }
        }

        $msg = (!$failed && count($success) === 1)
            ? (string) $success[0]['msg']
            : ('同步完成 ' . count($success) . ' 笔');

        if ($failed) {
            $details = [];
            foreach ($failed as $item) {
                $details[] = '#' . $item['id'] . ' ' . $item['msg'];
            }
            $msg .= '，失败 ' . count($failed) . ' 笔：' . implode('；', $details);

            return json([
                'status' => (int) config('my.errorCode'),
                'msg'    => $msg,
                'data'   => ['success' => $success, 'failed' => $failed],
            ]);
        }

        return json(['status' => 200, 'msg' => $msg, 'data' => ['success' => $success, 'failed' => $failed]]);
    }

    protected function baseQuery()
    {
        $query = Db::name('withdraw_apply')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
