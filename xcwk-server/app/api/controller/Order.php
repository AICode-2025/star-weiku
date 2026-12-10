<?php

namespace app\api\controller;

use app\api\service\AccessService;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 统一订单状态查询（支付结果页轮询）
 * 契约：/Order/queryStatus  入参 order_no
 *
 * 按订单号前缀分派，口径与 SucaiOrder::notify（SucaiOrder.php:283）一致：
 *   'V'  → vip_order    （VipOrder.php:27  'V' . 20 位）
 *   'T'  → topic_order  （TopicOrder.php:38 微信单 'T'；:87 积分单 'TS'，同样命中此分支）
 *   其它 → sucai_order  （SucaiOrder.php:52 纯数字 20 位，不会被 V/T 命中）
 *
 * 返回统一结构，前端结果页只认 is_paid / is_unlock：
 *   order_no / order_type / pay_status / is_paid / is_unlock / title / price / pay_time
 */
class Order extends Common
{
    public function queryStatus()
    {
        $uid     = (int) $this->request->userInfo;
        $orderNo = trim((string) $this->request->param('order_no', ''));
        if ($orderNo === '') {
            throw new ValidateException('缺少订单号');
        }

        if (strpos($orderNo, 'V') === 0) {
            return $this->ok($this->vipStatus($uid, $orderNo));
        }
        if (strpos($orderNo, 'T') === 0) {
            return $this->ok($this->topicStatus($uid, $orderNo));
        }

        return $this->ok($this->sucaiStatus($uid, $orderNo));
    }

    // ---------------- 素材订单 ----------------

    private function sucaiStatus(int $uid, string $orderNo): array
    {
        $order = Db::name('sucai_order')
            ->where('sucai_order_no', $orderNo)->where('user_id', $uid)->find();
        if (!$order) {
            throw new ValidateException('订单不存在');
        }

        $sucai  = Db::name('sucai')->where('sucai_id', $order['sucai_id'])->find();
        $access = $sucai
            ? AccessService::check($uid, $sucai)
            : ['access' => false, 'method' => 'none', 'reason' => ''];

        $paid = (int) $order['pay_status'] === 1 ? 1 : 0;

        return [
            'order_no'       => $orderNo,
            'order_type'     => 'sucai',
            'pay_status'     => $paid,
            'is_paid'        => $paid,
            // 素材可能被积分 / 会员额度解锁，故以访问态为准而非订单态
            'is_unlock'      => $access['access'] ? 1 : 0,
            'access_type'    => (string) $access['method'],
            'tips'           => (string) $access['reason'],
            'title'          => (string) ($sucai['title'] ?? ''),
            'sucai_id'       => (int) $order['sucai_id'],
            'price'          => $this->money($order['price']),
            'pay_time'       => (int) ($order['pay_time'] ?? 0),
            'transaction_id' => (string) ($order['transaction_id'] ?? ''),
            'create_time'    => (int) ($order['create_time'] ?? 0),
        ];
    }

    // ---------------- 专题订单 ----------------

    private function topicStatus(int $uid, string $orderNo): array
    {
        $order = Db::name('topic_order')
            ->where('topic_order_no', $orderNo)->where('user_id', $uid)->find();
        if (!$order) {
            throw new ValidateException('订单不存在');
        }

        $topicId = (int) $order['sucai_topic_id'];
        $topic   = Db::name('sucai_topic')->where('sucai_topic_id', $topicId)->find();
        $paid    = (int) $order['pay_status'] === 1 ? 1 : 0;

        // 同一专题任一笔已支付即解锁（TopicOrder::hasPaid 同口径）
        $unlock = $paid;
        if ($unlock !== 1) {
            $unlock = Db::name('topic_order')
                ->where('user_id', $uid)->where('sucai_topic_id', $topicId)
                ->where('pay_status', 1)->count() > 0 ? 1 : 0;
        }

        return [
            'order_no'       => $orderNo,
            'order_type'     => 'topic',
            'pay_status'     => $paid,
            'is_paid'        => $paid,
            'is_unlock'      => $unlock,
            'access_type'    => $paid === 1 ? ((int) $order['pay_type'] === 3 ? 'score' : 'wechat') : 'none',
            'tips'           => '',
            'title'          => (string) ($topic['title'] ?? ''),
            'sucai_topic_id' => $topicId,
            'price'          => $this->money($order['price']),
            'pay_time'       => (int) ($order['pay_time'] ?? 0),
            'transaction_id' => (string) ($order['transaction_id'] ?? ''),
            'create_time'    => (int) ($order['create_time'] ?? 0),
        ];
    }

    // ---------------- 会员订单 ----------------

    private function vipStatus(int $uid, string $orderNo): array
    {
        $order = Db::name('vip_order')
            ->where('vip_order_no', $orderNo)->where('user_id', $uid)->find();
        if (!$order) {
            throw new ValidateException('订单不存在');
        }

        $vip  = Db::name('vip')->where('vip_id', $order['vip_id'])->find();
        $user = Db::name('user')->where('user_id', $uid)->find();
        $paid = (int) $order['pay_status'] === 1 ? 1 : 0;
        $expiretime = (int) ($user['expiretime'] ?? 0);

        return [
            'order_no'       => $orderNo,
            'order_type'     => 'vip',
            'pay_status'     => $paid,
            'is_paid'        => $paid,
            // 会员单以订单态为准：付了才算这笔开通成功，避免用户原有会员态误判
            'is_unlock'      => $paid,
            'access_type'    => $paid === 1 ? 'wechat' : 'none',
            'tips'           => '',
            'title'          => (string) ($vip['name'] ?? ''),
            'vip_id'         => (int) $order['vip_id'],
            'price'          => $this->money($order['price']),
            'pay_time'       => (int) ($order['pay_time'] ?? 0),
            'transaction_id' => (string) ($order['transaction_id'] ?? ''),
            'create_time'    => (int) ($order['create_time'] ?? 0),
            // 会员到期时间（秒级），结果页展示「有效期至」
            'expiretime'     => $expiretime,
        ];
    }
}
