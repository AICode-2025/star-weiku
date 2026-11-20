<?php

namespace app\api\model;

use think\Model;

class User extends Model
{
    protected $name = 'user';
    protected $pk   = 'user_id';
    protected $autoWriteTimestamp = false;

    /** 是否有效会员（未过期） */
    public function isVipValid(): bool
    {
        return $this->vip_id > 0 && $this->expiretime > time();
    }

    /** 增加积分并写流水 */
    public static function addScore(int $userId, float $score, int $type, string $remark = '', int $sucaiId = 0, string $orderNo = '', int $inviteUserId = 0): bool
    {
        if ($score == 0) {
            return true;
        }
        $user = self::find($userId);
        if (!$user) {
            return false;
        }
        \think\facade\Db::transaction(function () use ($user, $score, $type, $remark, $sucaiId, $orderNo, $inviteUserId) {
            // 用查询构造器 + raw（带括号），避免模型 save 把 raw 当字符串写入
            \think\facade\Db::name('user')->where('user_id', $user->user_id)->update([
                'user_score' => \think\facade\Db::raw('user_score + (' . (float) $score . ')'),
            ]);
            \think\facade\Db::name('score_record')->insert([
                'user_id'        => $user->user_id,
                'score'          => $score,
                'type'           => $type,
                'remark'         => $remark,
                'sucai_id'       => $sucaiId,
                'order_no'       => $orderNo,
                'invite_user_id' => $inviteUserId,
                'tenant_id'      => $user->tenant_id ?: 1,
                'create_time'    => time(),
            ]);
        });

        // 积分变动订阅消息：放在事务外，失败不影响积分入账
        try {
            $current = (float) \think\facade\Db::name('user')
                ->where('user_id', $user->user_id)->value('user_score');
            \app\api\service\SubscribeMessageService::scoreChange(
                (int) $user->user_id,
                $current,
                (float) $score,
                $remark
            );
        } catch (\Throwable $e) {
            \think\facade\Log::warning('[积分变动通知] ' . $e->getMessage());
        }

        return true;
    }
}
