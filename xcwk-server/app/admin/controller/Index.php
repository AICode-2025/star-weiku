<?php
/**
 * ============================================================================
 * * COPYRIGHT 2016-2019 xhadmin.com , and all rights reserved.
 * * WEBSITE: http://www.xhadmin.com;
 * ----------------------------------------------------------------------------
 * This is not a free software!You have not used for commercial purposes in the
 * premise of the program code to modify and use; and publication does not allow
 * any form of code for any purpose.
 * ============================================================================
 * Author: 寒塘冷月 QQ：274363574
 */

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

class Index extends Admin
{
    /** 主框架入口：整页布局下不再有 iframe，直接跳到对应首页 */
    public function index()
    {
        $roleId = (int) session('admin.role_id');
        $action = $roleId === 1 ? 'main' : 'normal';

        return redirect((string) url('admin/Index/' . $action));
    }

    /** 首页数据（GET 渲染页面，POST 返回卡片 + 图表） */
    public function main()
    {
        if (!$this->request->isPost()) {
            return view('main');
        }

        return json($this->mainData());
    }

    /** 非超级管理员首页 */
    public function normal()
    {
        return view('normal');
    }

    /** 检查更新（无升级包时返回 204，避免每次登录弹窗） */
    public function checkUpdate()
    {
        return json(['status' => 204, 'msg' => '已是最新版本']);
    }

    /** 系统公告 */
    public function getNotice()
    {
        return json([
            'status'       => 200,
            'msg'          => 'ok',
            'totalNotice'  => 0,
            'data'         => [],
        ]);
    }

    /** 首页卡片与趋势数据 */
    private function mainData(): array
    {
        $today = strtotime(date('Y-m-d'));
        $appId = AppContext::id();

        $userTotal  = Db::name('user')->where('app_id', $appId)->count();
        $userToday  = Db::name('user')->where('app_id', $appId)->where('create_time', '>=', $today)->count();
        $sucaiTotal = Db::name('sucai')->where('app_id', $appId)->count();
        $sucaiToday = Db::name('sucai')->where('app_id', $appId)->where('create_time', '>=', $today)->count();
        $orderMoney = (float) Db::name('sucai_order')->where('app_id', $appId)->where('pay_status', 1)->sum('price');
        $orderToday = (float) Db::name('sucai_order')->where('app_id', $appId)->where('pay_status', 1)->where('pay_time', '>=', $today)->sum('price');
        $applyTotal = Db::name('spread_apply')->where('app_id', $appId)->where('status', 0)->count()
            + Db::name('author_apply')->where('app_id', $appId)->where('status', 0)->count();
        $withdrawTotal = Db::name('withdraw_apply')->where('app_id', $appId)->where('pay_status', 0)->count();

        $card = [
            [
                'card_title'            => '用户总数',
                'title_icon'            => 'bx bx-user',
                'card_cycle'            => '今日 +' . $userToday,
                'card_cycle_back_color' => '#409eff',
                'vist_all_num'          => $userTotal,
                'bottom_title'          => '累计注册',
                'vist_num'              => '今日新增 ' . $userToday,
            ],
            [
                'card_title'            => '素材总数',
                'title_icon'            => 'bx bx-file',
                'card_cycle'            => '今日 +' . $sucaiToday,
                'card_cycle_back_color' => '#67c23a',
                'vist_all_num'          => $sucaiTotal,
                'bottom_title'          => '累计素材',
                'vist_num'              => '今日新增 ' . $sucaiToday,
            ],
            [
                'card_title'            => '素材订单收入',
                'title_icon'            => 'bx bx-wallet',
                'card_cycle'            => '今日 ' . $orderToday,
                'card_cycle_back_color' => '#e6a23c',
                'vist_all_num'          => $orderMoney,
                'bottom_title'          => '累计收入',
                'vist_num'              => '今日 ' . $orderToday,
            ],
            [
                'card_title'            => '待处理申请',
                'title_icon'            => 'bx bx-list-check',
                'card_cycle'            => '提现 ' . $withdrawTotal,
                'card_cycle_back_color' => '#f56c6c',
                'vist_all_num'          => $applyTotal,
                'bottom_title'          => '推广/作者待审',
                'vist_num'              => '提现待审 ' . $withdrawTotal,
            ],
        ];

        return [
            'status'         => 200,
            'msg'            => 'ok',
            'card_data'      => $card,
            'menus'          => [],
            'echat_data'     => ['day_count' => $this->orderTrend('近15天素材订单收入', 'price')],
            'vip_echat_data' => ['day_count' => $this->orderTrend('近15天会员订单收入', 'price', 'vip_order')],
        ];
    }

    /** 近 15 天收入趋势 */
    private function orderTrend(string $title, string $column, string $table = 'sucai_order'): array
    {
        $days = $data = [];
        for ($i = 14; $i >= 0; $i--) {
            $start  = strtotime(date('Y-m-d', strtotime("-{$i} day")));
            $days[] = date('m-d', $start);
            $data[] = (float) Db::name($table)
                ->where('app_id', AppContext::id())
                ->where('pay_status', 1)
                ->whereBetween('pay_time', [$start, $start + 86400])
                ->sum($column);
        }

        return ['title' => $title, 'day' => $days, 'data' => $data];
    }
}
