<?php

namespace app\api\controller;

use app\api\model\SucaiOrder as SucaiOrderModel;
use app\api\model\User as UserModel;
use app\api\service\AppWechatConfig;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 专题订单
 * 契约：/TopicOrder/wechatPay  /TopicOrder/createTopicScoreOrder
 *       /TopicOrder/find  /TopicOrder/getTopicOrderStatus
 */
class TopicOrder extends Common
{
    /** 微信支付下单 */
    public function wechatPay()
    {
        $this->recordIOSPurchase();

        $uid     = (int) $this->request->userInfo;
        $topicId = (int) $this->request->param('sucai_topic_id', 0);

        $topic = $this->getTopic($topicId);
        if ($this->hasPaid($uid, $topicId)) {
            return $this->ajaxReturn(config('my.successCode'), '已解锁', ['is_unlock' => 1]);
        }

        $price = (float) $topic['price'];
        if ($price <= 0) {
            throw new ValidateException('该专题无需付费');
        }

        $user = Db::name('user')->where('user_id', $uid)->find();
        if (!$user) {
            throw new ValidateException('用户信息异常');
        }

        $orderNo = 'T' . SucaiOrderModel::makeOrderNo();
        Db::name('topic_order')->insert([
            'topic_order_no' => $orderNo,
            'user_id'        => $uid,
            'sucai_topic_id' => $topicId,
            'price'          => $price,
            'pay_type'       => 1,
            'pay_status'     => 0,
            'tenant_id'      => $topic['tenant_id'] ?: 1,
            'create_time'    => time(),
        ]);

        // 按 X-Client-Platform 分端下单：小程序 JSAPI / Android·鸿蒙 APP / H5 MWEB
        $params = $this->buildPayParams(
            $orderNo,
            (int) round($price * 100),
            mb_substr($topic['title'], 0, 40),
            (string) ($user['openid'] ?? '')
        );

        return $this->ok(array_merge([
            'order_no' => $orderNo,
            'price'    => $price,
            // 原版读 e.timestamp（小写 t）
            'timestamp' => $params['timeStamp'] ?? '',
        ], $params));
    }

    /** 积分兑换专题 */
    public function createTopicScoreOrder()
    {
        $this->recordIOSPurchase();

        $uid     = (int) $this->request->userInfo;
        $topicId = (int) $this->request->param('sucai_topic_id', 0);

        $topic = $this->getTopic($topicId);
        if ($this->hasPaid($uid, $topicId)) {
            return $this->ajaxReturn(config('my.successCode'), '已解锁', ['is_unlock' => 1]);
        }

        $score = (float) $topic['sucai_score'];
        if ($score <= 0) {
            throw new ValidateException('该专题不支持积分兑换');
        }

        $user = UserModel::find($uid);
        if (!$user || (float) $user->user_score < $score) {
            throw new ValidateException('积分不足');
        }

        $orderNo = 'TS' . SucaiOrderModel::makeOrderNo();

        Db::transaction(function () use ($uid, $topicId, $score, $topic, $orderNo) {
            Db::name('topic_order')->insert([
                'topic_order_no' => $orderNo,
                'user_id'        => $uid,
                'sucai_topic_id' => $topicId,
                'price'          => 0,
                'pay_type'       => 3,
                'pay_status'     => 1,
                'pay_time'       => time(),
                'tenant_id'      => $topic['tenant_id'] ?: 1,
                'create_time'    => time(),
            ]);

            UserModel::addScore($uid, -$score, 5, '积分兑换专题：' . $topic['title'], 0, $orderNo);
        });

        return $this->ajaxReturn(config('my.successCode'), '兑换成功', [
            'order_no' => $orderNo, 'is_unlock' => 1,
        ]);
    }

    /** 开发期：模拟专题支付成功（与 SucaiOrder::mockPay / VipOrder::mockPayVip 对齐） */
    public function mockPay()
    {
        if (!AppWechatConfig::payMock((int) $this->appId)) {
            throw new ValidateException('模拟支付未开启');
        }

        $uid     = (int) $this->request->userInfo;
        $orderNo = (string) $this->request->param('order_no', '');

        $order = Db::name('topic_order')
            ->where('topic_order_no', $orderNo)->where('user_id', $uid)->find();
        if (!$order) {
            throw new ValidateException('订单不存在');
        }
        if ((int) $order['pay_status'] === 1) {
            return $this->ajaxReturn(config('my.successCode'), '订单已支付', ['is_unlock' => 1]);
        }

        Db::name('topic_order')->where('topic_order_id', $order['topic_order_id'])->update([
            'pay_status'     => 1,
            'transaction_id' => 'MOCK_' . $orderNo,
            'pay_time'       => time(),
        ]);

        return $this->ajaxReturn(config('my.successCode'), '模拟支付成功', [
            'order_no'  => $orderNo,
            'is_unlock' => 1,
        ]);
    }

    /** 专题订单详情（原版：res.pay_status 直接用，故返回扁平订单） */
    public function find()
    {
        $uid     = (int) $this->request->userInfo;
        $topicId = (int) $this->request->param('sucai_topic_id', 0);

        $order = Db::name('topic_order')
            ->where('user_id', $uid)->where('sucai_topic_id', $topicId)
            ->order('topic_order_id desc')->find();

        if (!$order) {
            return $this->ok(null);
        }
        $order['order'] = $order;

        return $this->ok($order);
    }

    /**
     * 专题解锁状态
     * 原版：if (null != res) 视为已解锁 —— 未解锁必须返回 null
     */
    public function getTopicOrderStatus()
    {
        $uid     = (int) $this->request->userInfo;
        $topicId = (int) $this->request->param('sucai_topic_id', 0);
        if ($topicId <= 0) {
            // 部分页面误传 sucai_id，这里兼容：按素材所在专题判断
            $sucaiId = (int) $this->request->param('sucai_id', 0);
            if ($sucaiId > 0) {
                $topicId = (int) Db::name('topic_sucai')->where('sucai_id', $sucaiId)
                    ->order('id asc')->value('sucai_topic_id');
            }
        }
        if ($topicId <= 0) {
            return $this->ok(null);
        }

        $order = Db::name('topic_order')
            ->where('user_id', $uid)->where('sucai_topic_id', $topicId)
            ->where('pay_status', 1)->order('topic_order_id desc')->find();

        if (!$order) {
            return $this->ok(null);
        }
        $order['is_unlock'] = 1;

        return $this->ok($order);
    }

    // ---------------- 内部 ----------------

    private function getTopic(int $topicId): array
    {
        if ($topicId <= 0) {
            throw new ValidateException('缺少 sucai_topic_id');
        }
        $topic = Db::name('sucai_topic')->where('sucai_topic_id', $topicId)->find();
        if (!$topic) {
            throw new ValidateException('专题不存在');
        }
        return $topic;
    }

    private function hasPaid(int $uid, int $topicId): bool
    {
        return $uid > 0 && Db::name('topic_order')
            ->where('user_id', $uid)->where('sucai_topic_id', $topicId)
            ->where('pay_status', 1)->count() > 0;
    }
}
