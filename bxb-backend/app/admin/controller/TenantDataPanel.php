<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 租户数据面板（后台）
 */
class TenantDataPanel extends Admin
{
    /** 页面 */
    public function index()
    {
        return view('index');
    }

    /** 各租户访问量统计 */
    public function getTenantViewCount()
    {
        $rows = Db::name('view_log')->field('tenant_id,COUNT(*) as view_count')
            ->group('tenant_id')->limit(200)->select()->toArray();

        $tenants = Db::name('tenant')->column('tenant_username', 'tenant_id');
        $list = [];
        foreach ($rows as $row) {
            $list[] = [
                'tenant_id'  => $row['tenant_id'],
                'view_count' => (int) $row['view_count'],
                'tenant'     => ['tenant_username' => $tenants[$row['tenant_id']] ?? ('租户' . $row['tenant_id'])],
            ];
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $list]);
    }

    /** 近 15 天访问趋势 */
    public function getViewLogCount()
    {
        $days = $data = [];
        for ($i = 14; $i >= 0; $i--) {
            $dayStart = strtotime(date('Y-m-d', strtotime("-{$i} day")));
            $days[]   = date('m-d', $dayStart);
            $data[]   = Db::name('view_log')->whereBetween('create_time', [$dayStart, $dayStart + 86400])->count();
        }

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => ['day_count' => ['day' => $days, 'data' => $data]],
        ]);
    }
}
