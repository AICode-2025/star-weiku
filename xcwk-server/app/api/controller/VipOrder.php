<?php

namespace app\api\controller;

use app\api\model\SucaiOrder as SucaiOrderModel;
use app\api\model\User as UserModel;
use app\api\service\AppWechatConfig;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 会员订单
 * 契约：/VipOrder/createVipOrder  /VipOrder/wechatPayVip
 *       /VipOrder/mockPayVip（开发期模拟支付）
 */
class VipOrder extends Common
{
    public function createVipOrder()
    {
        $this->recordIOSPurchase();

        $uid   = (int) $this->request->userInfo;
        $vipId = (int) $this->request->param('vip_id', 0);

        $vip = Db::name('vip')->where('vip_id', $vipId)->where('status', 1)->find();
        if (!$vip) {
            throw new ValidateException('会员套餐不存在');
        }

        $orderNo = 'V' . SucaiOrderModel::makeOrderNo();
        Db::name('vip_order')->insert([
            'vip_order_no' => $orderNo,
            'user_id'      => $uid,
            'vip_id'       => $vipId,
            'price'        => $vip['price'],
            'pay_type'     => 1,
            'pay_status'   => 0,
            'tenant_id'    => $vip['tenant_id'] ?: 1,
            'create_time'  => time(),
        ]);

        return $this->ajaxReturn(config('my.successCode'), 'ok', [
            'vip_order_no' => $orderNo,
            'price'        => (float) $vip['price'],
            'vip_name'     => $vip['name'],
        ]);
    }

    public function wechatPayVip()
    {
        $this->recordIOSPurchase();

        $uid     = (int) $this->request->userInfo;
        $orderNo = (string) $this->request->param('vip_order_no', '');

        $order = Db::name('vip_order')
            ->where('vip_order_no', $orderNo)->where('user_id', $uid)->find();
        if (!$order) {
            throw new ValidateException('订单不存在');
        }
        if ((int) $order['pay_status'] === 1) {
            return $this->ajaxReturn(config('my.successCode'), '订单已支付', ['is_paid' => 1]);
        }

        $user = Db::name('user')->where('user_id', $uid)->find();
        if (!$user) {
            throw new ValidateException('用户信息异常');
        }

        // 按 X-Client-Platform 分端下单：小程序 JSAPI / Android·鸿蒙 APP / H5 MWEB
        $params = $this->buildPayParams(
            $orderNo,
            (int) round((float) $order['price'] * 100),
            '会员开通',
            (string) ($user['openid'] ?? '')
        );

        return $this->ok(array_merge([
            'order_no'  => $orderNo,
            'price'     => (float) $order['price'],
            // 原版读 e.timestamp（小写 t）
            'timestamp' => $params['timeStamp'] ?? '',
        ], $params));
    }

    /** 开发期：模拟会员支付成功 */
    public function mockPayVip()
    {
        if (!AppWechatConfig::payMock((int) $this->appId)) {
            throw new ValidateException('模拟支付未开启');
        }

        $uid     = (int) $this->request->userInfo;
        $orderNo = (string) $this->request->param('vip_order_no', '');

        $order = Db::name('vip_order')
            ->where('vip_order_no', $orderNo)->where('user_id', $uid)->find();
        if (!$order) {
            throw new ValidateException('订单不存在');
        }
        if ((int) $order['pay_status'] === 1) {
            return $this->ajaxReturn(config('my.successCode'), '订单已支付', ['is_paid' => 1]);
        }

        $this->markPaidVip($order);

        return $this->ajaxReturn(config('my.successCode'), '模拟支付成功', ['is_paid' => 1]);
    }

    /** 会员订单置为已支付并开通会员（供 notify / mock 共用） */
    public function markPaidVip(array $order, string $transactionId = ''): void
    {
        if ((int) $order['pay_status'] === 1) {
            return;
        }

        Db::transaction(function () use ($order, $transactionId) {
            $affected = Db::name('vip_order')
                ->where('vip_order_id', $order['vip_order_id'])
                ->where('pay_status', 0)
                ->update([
                    'pay_status'     => 1,
                    'transaction_id' => $transactionId,
                    'pay_time'       => time(),
                ]);
            // 并发/重试回调：只有抢到状态变更的那一次才发放权益，避免重复延长会员与重复送积分
            if ($affected !== 1) {
                return;
            }

            $vip = Db::name('vip')->where('vip_id', $order['vip_id'])->find();
            if (!$vip) {
                return;
            }

            $user = UserModel::find($order['user_id']);
            if (!$user) {
                return;
            }

            $base = $user->expiretime > time() ? $user->expiretime : time();
            $user->vip_id      = $vip['vip_id'];
            $user->expiretime  = $base + (int) $vip['days'] * 86400;
            $user->update_time = time();
            $user->save();

            if ((int) $vip['bonus_score'] > 0) {
                UserModel::addScore((int) $order['user_id'], (float) $vip['bonus_score'], 4, '开通会员奖励');
            }
        });
    }
}
