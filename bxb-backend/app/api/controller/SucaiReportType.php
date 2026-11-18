<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 举报类型
 * 契约：/SucaiReportType/findAll
 * 原版直接用 res.map(...)，故 data 必须是数组
 */
class SucaiReportType extends Common
{
    public function findAll()
    {
        $list = Db::name('sucai_report_type')->order('sort asc, sucai_report_type_id asc')->select()->toArray();

        return $this->ok(array_map([$this, 'mapReportType'], $list));
    }
}
