<?php

namespace app\api\model;

use think\Model;

class SucaiOrder extends Model
{
    protected $name = 'sucai_order';
    protected $pk   = 'sucai_order_id';
    protected $autoWriteTimestamp = false;

    public function sucai()
    {
        return $this->belongsTo(Sucai::class, 'sucai_id', 'sucai_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    /** 生成订单号 */
    public static function makeOrderNo(): string
    {
        return date('YmdHis') . str_pad((string) mt_rand(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    /** 是否已购买 */
    public static function hasPaid(int $userId, int $sucaiId): bool
    {
        if ($userId <= 0 || $sucaiId <= 0) {
            return false;
        }
        return self::where('user_id', $userId)
            ->where('sucai_id', $sucaiId)
            ->where('pay_status', 1)
            ->count() > 0;
    }
}
