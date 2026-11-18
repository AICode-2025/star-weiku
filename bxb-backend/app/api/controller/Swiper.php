<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 首页轮播
 * 契约：/Swiper/findList
 */
class Swiper extends Common
{
    public function findList()
    {
        $appId = $this->appId;

        $list = Db::name('swiper')
            ->where('app_id', $appId)
            ->where('status', 1)
            ->order('sort desc, swiper_id desc')
            ->select()->toArray();

        return $this->ajaxReturn(config('my.successCode'), 'ok', ['data' => $list]);
    }
}
