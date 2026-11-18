<?php

namespace app\api\service;

use app\api\model\SucaiOrder;
use app\api\model\User;
use think\facade\Db;

/**
 * 权益引擎 · 所有"能否访问素材"的判定收敛到这里
 *
 * 原系统有 6 种解锁方式（免费/已购/积分/专题/会员额度/会员专属/任务/邀请），
 * 分散在各控制器里；这里统一成单一入口，避免前后端各写一套。
 */
class AccessService
{
    /**
     * 判断用户是否有权访问某素材
     * @return array{access:bool, method:string, reason:string}
     */
    public static function check(int $userId, array $sucai): array
    {
        $sucaiId  = (int) ($sucai['sucai_id'] ?? 0);
        $tenantId = (int) ($sucai['tenant_id'] ?? 1);

        if ($sucaiId <= 0) {
            return self::deny('素材不存在');
        }

        // 1. 免费素材
        if ((float) $sucai['sucai_price'] <= 0
            && (float) $sucai['sucai_score'] <= 0
            && (int) $sucai['vip_id'] === 0
            && (int) $sucai['is_open_video'] === 0
            && (int) $sucai['is_open_invite'] === 0
            && (int) $sucai['is_vip_unlock_open'] === 0) {
            return self::allow('free');
        }

        // 未登录：只能看免费内容
        if ($userId <= 0) {
            return self::deny('请先登录');
        }

        // 作者本人：始终保留完整内容（与列表遮挡规则一致）
        if ((int) ($sucai['user_id'] ?? 0) === $userId) {
            return self::allow('author');
        }

        // 2. 已购买
        if (SucaiOrder::hasPaid($userId, $sucaiId)) {
            return self::allow('paid');
        }

        // 3. 积分兑换过
        $scoreOrder = Db::name('score_order')
            ->where('user_id', $userId)
            ->where('sucai_id', $sucaiId)
            ->where('status', 1)
            ->count();
        if ($scoreOrder > 0) {
            return self::allow('score');
        }

        // 4. 已购买所属专题
        $topicIds = Db::name('topic_sucai')->where('sucai_id', $sucaiId)->column('sucai_topic_id');
        if ($topicIds) {
            $topicPaid = Db::name('topic_order')
                ->where('user_id', $userId)
                ->whereIn('sucai_topic_id', $topicIds)
                ->where('pay_status', 1)
                ->count();
            if ($topicPaid > 0) {
                return self::allow('topic');
            }
        }

        // 5. 会员额度解锁记录
        $unlock = Db::name('vip_unlock')
            ->where('user_id', $userId)
            ->where('sucai_id', $sucaiId)
            ->count();
        if ($unlock > 0) {
            return self::allow('vip_unlock');
        }

        $user = User::find($userId);
        $isVipValid = $user && $user->isVipValid();

        // 6. 会员专属内容
        if ((int) $sucai['vip_id'] > 0 && $isVipValid) {
            $needLevel = (int) Db::name('vip')->where('vip_id', (int) $sucai['vip_id'])->value('level');
            $userLevel = (int) Db::name('vip')->where('vip_id', (int) $user->vip_id)->value('level');
            if ($userLevel >= $needLevel) {
                return self::allow('vip_only');
            }
        }

        // 7. 会员每日免费额度
        if ((int) $sucai['is_vip_unlock_open'] === 1 && $isVipValid) {
            $freeTimes = (int) Db::name('vip')->where('vip_id', (int) $user->vip_id)->value('free_times');
            $todayUsed = Db::name('vip_unlock')
                ->where('user_id', $userId)
                ->whereBetween('create_time', [strtotime('today'), strtotime('tomorrow')])
                ->count();
            if ($freeTimes > 0 && $todayUsed < $freeTimes) {
                return self::allow('vip_free');
            }
        }

        // 8. 激励视频任务已完成
        $taskDone = Db::name('task_record')
            ->where('user_id', $userId)
            ->where('sucai_id', $sucaiId)
            ->where('status', 1)
            ->count();
        if ($taskDone > 0) {
            return self::allow('task');
        }

        // 9. 邀请助力达标
        if ((int) $sucai['is_open_invite'] === 1 && (int) $sucai['invite_num'] > 0) {
            $helped = Db::name('invite_record')
                ->where('user_id', $userId)
                ->where('sucai_id', $sucaiId)
                ->count();
            if ($helped >= (int) $sucai['invite_num']) {
                return self::allow('invite');
            }
        }

        return self::deny('尚未解锁该内容');
    }

    /**
     * 返回该素材对当前用户可用的解锁方式（供前端渲染按钮）
     */
    public static function methods(int $userId, array $sucai): array
    {
        $list = [];

        if ((float) $sucai['sucai_price'] > 0) {
            $list[] = ['method' => 'wechat', 'label' => '微信支付', 'price' => (float) $sucai['sucai_price']];
        }
        if ((float) $sucai['sucai_score'] > 0) {
            $list[] = ['method' => 'score', 'label' => '积分兑换', 'score' => (float) $sucai['sucai_score']];
        }
        if ((int) $sucai['is_open_video'] === 1) {
            $list[] = ['method' => 'video', 'label' => '看视频解锁'];
        }
        if ((int) $sucai['is_open_invite'] === 1 && (int) $sucai['invite_num'] > 0) {
            $list[] = ['method' => 'invite', 'label' => '邀请' . $sucai['invite_num'] . '人解锁', 'invite_num' => (int) $sucai['invite_num']];
        }
        if ((int) $sucai['is_vip_unlock_open'] === 1) {
            $list[] = ['method' => 'vip', 'label' => '会员免费解锁'];
        }

        return $list;
    }

    private static function allow(string $method): array
    {
        return ['access' => true, 'method' => $method, 'reason' => ''];
    }

    private static function deny(string $reason): array
    {
        return ['access' => false, 'method' => 'none', 'reason' => $reason];
    }
}
