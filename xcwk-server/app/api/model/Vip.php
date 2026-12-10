<?php

namespace app\api\model;

use think\Model;

class Vip extends Model
{
    protected $name = 'vip';
    protected $pk   = 'vip_id';
    protected $autoWriteTimestamp = false;

    /** 下一等级 */
    public static function nextLevel(int $vipId, int $appId = 1)
    {
        return self::where('app_id', $appId)
            ->where('status', 1)
            ->where('level', '>', (int) self::where('vip_id', $vipId)->value('level'))
            ->order('level asc')
            ->find();
    }
}
