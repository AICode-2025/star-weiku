<?php

namespace app\api\controller;

use app\api\model\SucaiOrder as SucaiOrderModel;
use app\api\service\AccessService;
use app\api\service\AppWechatConfig;
use app\api\service\MiniConfig;
use app\api\service\WechatPayService;
use think\facade\Db;
use think\facade\Log;
use think\exception\ValidateException;

/**
 * 素材订单接口
 * 契约：/SucaiOrder/wechatPay  /SucaiOrder/getSucaiStatus  /SucaiOrder/getAuthorOrderCount
 *       /SucaiOrder/notify（支付回调，公开）
 */
class SucaiOrder extends Common
{
    /**
     * 微信支付下单（一次调用返回支付参数，符合前端契约）
     */
    public function wechatPay()
    {
        // iOS 来源仅记录端标识，不做拦截
        $this->recordIOSPurchase();

        $uid     = (int) $this->request->userInfo;
        $sucaiId = (int) $this->request->param('sucai_id', 0);
        if ($sucaiId <= 0) {
            throw new ValidateException('缺少 sucai_id');
        }

        $sucai = Db::name('sucai')->where('sucai_id', $sucaiId)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }

        // 已有权限直接返回
        $access = AccessService::check($uid, $sucai);
        if ($access['access']) {
            return $this->ajaxReturn(config('my.successCode'), '已解锁', ['is_unlock' => 1]);
        }

        $price = (float) $sucai['sucai_price'];
        if ($price <= 0) {
            throw new ValidateException('该素材无需付费');
        }

        $user = Db::name('user')->where('user_id', $uid)->find();
        if (!$user) {
            throw new ValidateException('用户信息异常');
        }

        $orderNo = SucaiOrderModel::makeOrderNo();
        Db::name('sucai_order')->insert([
            'sucai_order_no' => $orderNo,
            'user_id'        => $uid,
            'sucai_id'       => $sucaiId,
            'price'          => $price,
            'pay_type'       => 1,
            'pay_status'     => 0,
            'app_id'         => (int) $this->appId ?: 1,
            'create_time'    => time(),
        ]);

        try {
            // 按 X-Client-Platform 分端下单：小程序 JSAPI / Android·鸿蒙 APP / H5 MWEB
            $params = $this->buildPayParams(
                $orderNo,
                (int) round($price * 100),
                mb_substr($sucai['title'], 0, 40),
                (string) ($user['openid'] ?? '')
            );
        } catch (\Exception $e) {
            Log::error('微信下单失败：' . $e->getMessage());
            throw new ValidateException('下单失败：' . $e->getMessage());
        }

        return $this->ok(array_merge([
            'order_no'  => $orderNo,
            'price'     => $price,
            // 原版读 s.timestamp（小写 t）
            'timestamp' => $params['timeStamp'] ?? '',
        ], $params));
    }

    /**
     * 查询素材访问状态（前端 getSucaiStatus）
     */
    public function getSucaiStatus()
    {
        $uid     = (int) $this->request->userInfo;
        $sucaiId = (int) $this->request->param('sucai_id', 0);

        $sucai = Db::name('sucai')->where('sucai_id', $sucaiId)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }

        $access = AccessService::check($uid, $sucai);

        // 原版把返回值直接赋给 currentOpenSucaiOrder，并取 .is_unlock
        return $this->ok([
            'is_unlock'   => $access['access'] ? 1 : 0,
            'access_type' => $access['method'],
            'tips'        => $access['reason'],
            'pay_status'  => $access['access'] ? 1 : 0,
        ]);
    }

    /**
     * 创作者订单统计
     */
    public function getAuthorOrderCount()
    {
        $uid    = (int) $this->request->userInfo;
        $userId = (int) $this->request->param('user_id', 0) ?: $uid;

        $sucaiIds = Db::name('sucai')->where('user_id', $userId)->column('sucai_id');
        $count = 0;
        $money = 0;
        if ($sucaiIds) {
            $orders = Db::name('sucai_order')
                ->whereIn('sucai_id', $sucaiIds)
                ->where('pay_status', 1)
                ->field('price')
                ->select()
                ->toArray();
            $count = count($orders);
            $money = array_sum(array_column($orders, 'price'));
        }

        // 原版：data 直接是订单数（数字）
        return $this->ok($count);
    }

    /**
     * 当前用户订单列表
     * 参数：page / limit / pay_status（0 待支付 1 已支付，留空为全部）
     * 返回：data.data 订单数组 + data.total（与素材列表一致）
     */
    public function findList()
    {
        $uid      = (int) $this->request->userInfo;
        $page     = max(1, (int) $this->request->param('page', 1));
        $limit    = min(50, max(1, (int) $this->request->param('limit', 10)));
        $payStatus = (string) $this->request->param('pay_status', $this->request->param('status', ''));

        $where = [['user_id', '=', $uid]];
        if (in_array($payStatus, ['0', '1'], true)) {
            $where[] = ['pay_status', '=', (int) $payStatus];
        }

        $total = Db::name('sucai_order')->where($where)->count();
        $list  = Db::name('sucai_order')
            ->where($where)
            ->field('sucai_order_id,sucai_order_no,user_id,sucai_id,price,pay_type,pay_status,transaction_id,pay_time,create_time')
            ->order('sucai_order_id desc')
            ->page($page, $limit)
            ->select()
            ->toArray();

        $sucaiMap = $this->sucaiBriefMap(array_column($list, 'sucai_id'));
        foreach ($list as &$row) {
            $row['price'] = $this->money($row['price'] ?? 0);
            $row['sucai'] = $sucaiMap[(int) $row['sucai_id']] ?? null;
        }
        unset($row);

        return $this->ok([
            'data'  => $list,
            'total' => $total,
            'page'  => $page,
            'limit' => $limit,
        ]);
    }

    /**
     * 当前用户已购/已解锁素材列表
     * 汇总：付费订单、积分兑换、会员额度解锁（同一素材保留最近一次）
     * 参数：page / limit
     */
    public function findPurchasedList()
    {
        $uid   = (int) $this->request->userInfo;
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 10)));

        $records = [];

        $paid = Db::name('sucai_order')
            ->where('user_id', $uid)->where('pay_status', 1)
            ->field('sucai_id,create_time,pay_time')
            ->select()->toArray();
        foreach ($paid as $row) {
            $records[] = [
                'sucai_id'    => (int) $row['sucai_id'],
                'unlock_type' => 'paid',
                'unlock_time' => (int) ($row['pay_time'] ?: $row['create_time']),
            ];
        }

        $score = Db::name('score_order')
            ->where('user_id', $uid)->where('status', 1)
            ->field('sucai_id,create_time')
            ->select()->toArray();
        foreach ($score as $row) {
            $records[] = [
                'sucai_id'    => (int) $row['sucai_id'],
                'unlock_type' => 'score',
                'unlock_time' => (int) $row['create_time'],
            ];
        }

        $vip = Db::name('vip_unlock')
            ->where('user_id', $uid)
            ->field('sucai_id,create_time')
            ->select()->toArray();
        foreach ($vip as $row) {
            $records[] = [
                'sucai_id'    => (int) $row['sucai_id'],
                'unlock_type' => 'vip_unlock',
                'unlock_time' => (int) $row['create_time'],
            ];
        }

        // 同一素材多次解锁只保留最近一次
        $merged = [];
        foreach ($records as $row) {
            $sid = $row['sucai_id'];
            if (!isset($merged[$sid]) || $row['unlock_time'] > $merged[$sid]['unlock_time']) {
                $merged[$sid] = $row;
            }
        }
        $merged = array_values($merged);
        usort($merged, function ($a, $b) {
            return $b['unlock_time'] <=> $a['unlock_time'];
        });

        $total = count($merged);
        $slice = array_slice($merged, ($page - 1) * $limit, $limit);
        $sucaiMap = $this->sucaiBriefMap(array_column($slice, 'sucai_id'));

        $list = [];
        foreach ($slice as $row) {
            $sucai = $sucaiMap[$row['sucai_id']] ?? null;
            if (!$sucai) {
                continue;
            }
            $sucai['unlock_type'] = $row['unlock_type'];
            $sucai['unlock_time'] = $row['unlock_time'];
            $list[] = $sucai;
        }

        return $this->ok([
            'data'  => $list,
            'total' => $total,
            'page'  => $page,
            'limit' => $limit,
        ]);
    }

    /** 素材简要信息（列表卡片所需字段，不带大字段与未解锁地址） */
    private function sucaiBriefMap(array $sucaiIds): array
    {
        $ids = array_values(array_unique(array_filter(array_map('intval', $sucaiIds))));
        if (!$ids) {
            return [];
        }

        $rows = Db::name('sucai')->whereIn('sucai_id', $ids)
            ->field('sucai_id,user_id,tenant_id,sucai_cat_id,sucai_type_id,title,sucai_images,sucai_video,'
                . 'sucai_audio,sucai_doc,sucai_price,sucai_virtual_price,sucai_score,vip_id,is_open_video,'
                . 'is_open_invite,invite_num,is_vip_unlock_open,view_count,share_count,create_time')
            ->select()
            ->toArray();
        $rows = $this->mapSucaiList($this->maskSucaiSecretList($rows), true);

        return array_column($rows, null, 'sucai_id');
    }

    /**
     * 微信支付回调（公开，不鉴权）
     */
    public function notify()
    {
        $raw = file_get_contents('php://input');

        // 1) 先解析 out_trade_no（不验签、不写业务表）
        try {
            $parsed = WechatPayService::parseNotify($raw);
        } catch (\Throwable $e) {
            Log::error('支付回调 XML 解析失败：' . $e->getMessage());
            return $this->notifyFail('xml error');
        }
        if (($parsed['return_code'] ?? '') !== 'SUCCESS') {
            return $this->notifyFail('return code');
        }

        $orderNo = (string) ($parsed['out_trade_no'] ?? '');
        if ($orderNo === '') {
            return $this->notifyFail('missing order');
        }

        // 2) 查订单，确定应用归属
        $order = null;
        if (strpos($orderNo, 'V') === 0) {
            $order = Db::name('vip_order')->where('vip_order_no', $orderNo)->find();
        } elseif (strpos($orderNo, 'T') === 0) {
            $order = Db::name('topic_order')->where('topic_order_no', $orderNo)->find();
        } else {
            $order = Db::name('sucai_order')->where('sucai_order_no', $orderNo)->find();
        }
        if (!$order) {
            Log::error('支付回调订单不存在：' . $orderNo);
            return $this->notifyFail('order not found');
        }

        $appId = (int) ($order['app_id'] ?? 0);
        if ($appId <= 0) {
            Log::error('支付回调订单缺少 app_id：' . $orderNo);
            return $this->notifyFail('order app missing');
        }

        // 3) 用订单所属应用的凭据验签（24h 内轮换用旧密钥兜底）
        try {
            $pay  = new WechatPayService($appId);
            $data = $pay->verifyNotify($raw);
        } catch (\Throwable $e) {
            Log::error('支付回调验签失败：' . $e->getMessage() . ' order=' . $orderNo . ' app=' . $appId);
            return $this->notifyFail('sign error');
        }
        if ((string) ($data['out_trade_no'] ?? '') !== $orderNo) {
            Log::error('支付回调订单号不一致：' . $orderNo);
            return $this->notifyFail('order mismatch');
        }
        if (($data['result_code'] ?? '') !== 'SUCCESS') {
            return response($pay->notifySuccess());
        }

        // 3.5) 校验实付金额与订单金额一致（防篡改 total_fee 降额支付）
        $paidFee  = (int) ($data['total_fee'] ?? 0);
        $orderFee = (int) round(((float) ($order['price'] ?? 0)) * 100);
        if ($paidFee !== $orderFee) {
            Log::error('支付回调金额不一致：' . $orderNo . ' 实付=' . $paidFee . ' 应付=' . $orderFee);
            return $this->notifyFail('amount mismatch');
        }

        $txn = (string) ($data['transaction_id'] ?? '');

        // 4) 验签通过后才更新业务数据（各 markPaid 内部幂等）
        if (strpos($orderNo, 'V') === 0) {
            app(\app\api\controller\VipOrder::class)->markPaidVip($order, $txn);
        } elseif (strpos($orderNo, 'T') === 0) {
            // 条件更新 + 影响行数判定：重试/并发回调只处理一次
            $affected = Db::name('topic_order')
                ->where('topic_order_id', $order['topic_order_id'])
                ->where('pay_status', 0)
                ->update([
                    'pay_status'     => 1,
                    'transaction_id' => $txn,
                    'pay_time'       => time(),
                ]);
            if ($affected !== 1) {
                return response($pay->notifySuccess());
            }
        } else {
            $this->markPaid($order, $txn);
        }

        return response($pay->notifySuccess());
    }

    /** 回调失败响应（微信会按策略重试） */
    private function notifyFail(string $msg)
    {
        return response('<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA['
            . $msg . ']]></return_msg></xml>');
    }

    /**
     * 模拟支付成功（仅开发期 pay_mock=true 可用）
     * 用于本地跑通「下单 → 支付 → 解锁 → 分润」闭环
     */
    public function mockPay()
    {
        if (!AppWechatConfig::payMock($this->appId)) {
            throw new ValidateException('模拟支付未开启');
        }

        $uid     = (int) $this->request->userInfo;
        $orderNo = (string) $this->request->param('order_no', '');

        $order = Db::name('sucai_order')
            ->where('sucai_order_no', $orderNo)
            ->where('user_id', $uid)
            ->find();

        if (!$order) {
            throw new ValidateException('订单不存在');
        }
        if ((int) $order['pay_status'] === 1) {
            return $this->ajaxReturn(config('my.successCode'), '订单已支付', ['is_unlock' => 1]);
        }

        $this->markPaid($order, 'MOCK_' . $orderNo);

        return $this->ajaxReturn(config('my.successCode'), '模拟支付成功', [
            'order_no'  => $orderNo,
            'is_unlock' => 1,
        ]);
    }

    /** 订单置为已支付 + 分润 + 积分（notify 与 mockPay 共用） */
    private function markPaid(array $order, string $transactionId = ''): void
    {
        if ((int) $order['pay_status'] === 1) {
            return;
        }

        Db::transaction(function () use ($order, $transactionId) {
            // 幂等：仅当仍为未支付时才置为已支付，用影响行数判定是否首次入账，
            // 避免并发重复回调（notify 重试 / mockPay）重复分润与加分。
            $affected = Db::name('sucai_order')
                ->where('sucai_order_id', $order['sucai_order_id'])
                ->where('pay_status', 0)
                ->update([
                    'pay_status'     => 1,
                    'transaction_id' => $transactionId,
                    'pay_time'       => time(),
                ]);
            if ($affected !== 1) {
                return; // 已被其它请求处理，跳过分润与积分
            }

            $this->settleRebate($order, $transactionId);

            // 支付奖励积分（后台 sucai_score_limit 为每日可获得积分上限，未配置不限制）
            $bonus = (int) Db::name('config')->where('name', 'pay_score')->value('data');
            if ($bonus > 0 && $this->underScoreLimit((int) $order['user_id'])) {
                \app\api\model\User::addScore(
                    (int) $order['user_id'],
                    $bonus,
                    2,
                    '购买素材奖励',
                    (int) $order['sucai_id'],
                    $order['sucai_order_no']
                );
            }
        });
    }

    // ---------------- 分润 ----------------

    private function settleRebate(array $order, string $transactionId = ''): void
    {
        $cfg = config('my.distri');

        // 后台小程序配置优先，缺省回落 config/my.php
        $open = MiniConfig::raw('is_open_distri');
        if ($open !== null ? (int) $open !== 1 : empty($cfg['is_open'])) {
            return;
        }

        $buyer = Db::name('user')->where('user_id', $order['user_id'])->find();
        $sucai = Db::name('sucai')->where('sucai_id', $order['sucai_id'])->find();
        if (!$buyer || !$sucai) {
            return;
        }

        $price = (float) $order['price'];
        $appId = (int) ($order['app_id'] ?? $this->appId) ?: 1;
        $firstRate  = MiniConfig::rate('first_distri_per', (float) ($cfg['first_per'] ?? 0.10));
        $secondRate = MiniConfig::rate('second_distri_per', (float) ($cfg['second_per'] ?? 0.05));

        // 直推（一级）
        $pid = (int) $buyer['pid'];
        if ($pid > 0) {
            $this->addRebate($order['sucai_order_no'], $pid, (int) $buyer['user_id'], 1,
                round($price * $firstRate, 2), (int) $order['sucai_id'], $appId);

            // 间接（二级）
            $parent = Db::name('user')->where('user_id', $pid)->field('pid')->find();
            if ($parent && (int) $parent['pid'] > 0) {
                $this->addRebate($order['sucai_order_no'], (int) $parent['pid'], (int) $buyer['user_id'], 2,
                    round($price * $secondRate, 2), (int) $order['sucai_id'], $appId);
            }
        }

        // 创作者分成（后台 is_author_distri=0 时关闭；比例配置优先，默认 0.70 保证历史行为不变）
        $authorEnabled = MiniConfig::raw('is_author_distri');
        if ($authorEnabled !== null && (int) $authorEnabled !== 1) {
            return;
        }
        $authorId = (int) $sucai['user_id'];
        if ($authorId > 0 && $authorId !== (int) $buyer['user_id']) {
            $authorRate = $this->authorRebateRate();
            $this->addRebate($order['sucai_order_no'], $authorId, (int) $buyer['user_id'], 3,
                round($price * $authorRate, 2), (int) $order['sucai_id'], $appId);
        }
    }

    /**
     * 创作者分成比例：小程序 author_distri_rate 优先，
     * 其次 cd_config.author_distri_per，最后回落 config/my.php
     */
    private function authorRebateRate(): float
    {
        if (MiniConfig::raw('author_distri_rate') !== null) {
            return MiniConfig::rate('author_distri_rate', 0.70);
        }

        $rate = Db::name('config')->where('name', 'author_distri_per')->value('data');
        if ($rate === null || $rate === '') {
            $rate = config('my.distri.author_per', 0.70);
        }

        return MiniConfig::normalizeRate((float) $rate);
    }

    /** 每日解锁素材获得积分的次数是否未超限（sucai_score_limit 未配置时不限制） */
    private function underScoreLimit(int $uid): bool
    {
        $limit = MiniConfig::raw('sucai_score_limit');
        if ($limit === null) {
            return true;
        }

        $todayCount = Db::name('sucai_order')->where('user_id', $uid)->where('pay_status', 1)
            ->whereBetween('create_time', [strtotime('today'), strtotime('tomorrow')])->count();

        return $todayCount <= (int) $limit;
    }

    private function addRebate(string $orderNo, int $userId, int $fromUserId, int $type, float $money, int $sucaiId, int $appId = 1): void
    {
        if ($money <= 0 || $userId <= 0) {
            return;
        }

        $user = Db::name('user')->where('user_id', $userId)->find();
        if (!$user) {
            return;
        }

        Db::name('rebate_record')->insert([
            'order_no'       => $orderNo,
            'user_id'        => $userId,
            'rebate_user_id' => $fromUserId,
            'rebate_item'    => '素材购买分润',
            'rebate_money'   => $money,
            'rebate_type'    => $type,
            'sucai_id'       => $sucaiId,
            'app_id'         => $appId ?: 1,
            'create_time'    => time(),
        ]);

        Db::name('user')->where('user_id', $userId)->inc('money', $money)->update();
    }
}
