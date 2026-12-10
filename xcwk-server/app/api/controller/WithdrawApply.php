<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use app\api\service\AppWechatConfig;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 提现
 * 契约：/WithdrawApply/findList  /WithdrawApply/withdraw  /WithdrawApply/getAlreadyWithdraw
 */
class WithdrawApply extends Common
{
    public function findList()
    {
        $uid   = (int) $this->request->userInfo;
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 10)));

        $total = Db::name('withdraw_apply')->where('user_id', $uid)->count();
        $list  = Db::name('withdraw_apply')->where('user_id', $uid)
            ->order('withdraw_apply_id desc')->page($page, $limit)->select()->toArray();

        return $this->ajaxReturn(config('my.successCode'), 'ok', [
            'data' => $list, 'total' => $total,
        ]);
    }

    public function withdraw()
    {
        $uid     = (int) $this->request->userInfo;
        $money   = round((float) $this->request->param('apply_money', 0), 2);
        $payType = (int) $this->request->param('pay_type', 1);

        // 按应用的功能开关拒绝（后台关闭提现后，接口层同样拒绝）
        if (!AppWechatConfig::withdrawEnabled((int) $this->appId)) {
            throw new ValidateException('该应用未开通提现');
        }

        $cfg = config('my.distri');

        if ($money <= 0) {
            throw new ValidateException('请输入提现金额');
        }
        if ($money < (float) $cfg['min_withdraw']) {
            throw new ValidateException('最低提现 ' . $cfg['min_withdraw'] . ' 元');
        }

        $user = UserModel::find($uid);
        if (!$user) {
            throw new ValidateException('用户不存在');
        }
        if ((float) $user->money < $money) {
            throw new ValidateException('可提现余额不足');
        }

        // 有待审核/待打款申请时不允许重复提交
        $pending = Db::name('withdraw_apply')->where('user_id', $uid)->whereIn('pay_status', [0, 3])->count();
        if ($pending > 0) {
            throw new ValidateException('已有待审核/待打款的提现申请');
        }

        $fee  = round($money * (float) $cfg['withdraw_rate'], 2);
        $real = round($money - $fee, 2);

        if ($real <= 0) {
            throw new ValidateException('提现金额过小');
        }

        $applyNo  = 'W' . date('YmdHis') . str_pad((string) mt_rand(0, 9999), 4, '0', STR_PAD_LEFT);
        $appId    = (int) $this->appId ?: 1;
        $wxName   = (string) $this->request->param('wx_realname', '');
        $aliAcc   = (string) $this->request->param('alipay_account', '');
        $aliName  = (string) $this->request->param('ali_realname', '');

        Db::transaction(function () use ($uid, $money, $fee, $real, $payType, $applyNo, $appId, $wxName, $aliAcc, $aliName) {
            // 并发安全：条件扣款（余额充足才扣），用影响行数判定，未扣到则整体回滚，
            // 防止并发提交导致余额被扣成负数（双花）。
            $affected = Db::name('user')
                ->where('user_id', $uid)
                ->where('money', '>=', $money)
                ->dec('money', $money)
                ->update();
            if ($affected !== 1) {
                throw new ValidateException('可提现余额不足');
            }

            Db::name('withdraw_apply')->insert([
                'withdraw_apply_no' => $applyNo,
                'user_id'        => $uid,
                'apply_money'    => $money,
                'fee'            => $fee,
                'real_money'     => $real,
                'pay_type'       => $payType,
                'pay_status'     => 0,
                'wx_realname'    => $wxName,
                'alipay_account' => $aliAcc,
                'ali_realname'   => $aliName,
                'app_id'         => $appId,
                'create_time'    => time(),
            ]);
        });

        // 原版读 res.code / res.msg
        return $this->ok([
            'code'       => 200,
            'apply_no'   => $applyNo,
            'fee'        => $fee,
            'real_money' => $real,
        ], '提现申请已提交');
    }

    /** 已提现金额（原版：data 直接是数字） */
    public function getAlreadyWithdraw()
    {
        $uid = (int) $this->request->userInfo;

        $already = Db::name('withdraw_apply')->where('user_id', $uid)->where('pay_status', 1)->sum('apply_money');

        return $this->ok(round((float) $already, 2));
    }
}
