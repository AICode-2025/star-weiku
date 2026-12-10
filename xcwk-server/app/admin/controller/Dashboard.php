<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 后台数据总览
 */
class Dashboard extends Admin
{
    /** 页面 */
    public function index()
    {
        return view('index');
    }

    /** 统计数据（JSON） */
    public function data()
    {
        $start = strtotime('today');
        $end   = strtotime('tomorrow');
        $appId = AppContext::id();

        $data = [
            'user_count'        => Db::name('user')->where('app_id', $appId)->count(),
            'today_user'        => Db::name('user')->where('app_id', $appId)->whereBetween('create_time', [$start, $end])->count(),
            'sucai_count'       => Db::name('sucai')->where('app_id', $appId)->count(),
            'sucai_today'       => Db::name('sucai')->where('app_id', $appId)->whereBetween('create_time', [$start, $end])->count(),
            'order_count'       => Db::name('sucai_order')->where('app_id', $appId)->where('pay_status', 1)->count(),
            'order_money'       => round((float) Db::name('sucai_order')->where('app_id', $appId)->where('pay_status', 1)->sum('price'), 2),
            'order_today'       => Db::name('sucai_order')->where('app_id', $appId)->where('pay_status', 1)->whereBetween('pay_time', [$start, $end])->count(),
            'vip_order_count'   => Db::name('vip_order')->where('app_id', $appId)->where('pay_status', 1)->count(),
            'vip_order_money'   => round((float) Db::name('vip_order')->where('app_id', $appId)->where('pay_status', 1)->sum('price'), 2),
            'topic_order_count' => Db::name('topic_order')->where('app_id', $appId)->where('pay_status', 1)->count(),
            'withdraw_pending'  => Db::name('withdraw_apply')->where('app_id', $appId)->where('pay_status', 0)->count(),
            'withdraw_total'    => round((float) Db::name('withdraw_apply')->where('app_id', $appId)->where('pay_status', 1)->sum('real_money'), 2),
            'rebate_total'      => round((float) Db::name('rebate_record')->where('app_id', $appId)->sum('rebate_money'), 2),
            'apply_pending'     => Db::name('spread_apply')->where('app_id', $appId)->where('status', 0)->count()
                + Db::name('author_apply')->where('app_id', $appId)->where('status', 0)->count(),
        ];

        return json(['status' => 200, 'msg' => 'ok', 'data' => $data]);
    }
}
