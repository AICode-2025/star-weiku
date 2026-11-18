<?php

namespace app\admin\controller;

/**
 * 举报类型（后台）
 */
class SucaiReportType extends AdminCrud
{
    protected $table = 'sucai_report_type';
    protected $pk = 'sucai_report_type_id';
    protected $likeFields = ['sucai_report_type_name'];
    protected $defaultOrder = 'sort asc, sucai_report_type_id asc';
    protected $exportTitles = [
        'sucai_report_type_id'   => '编号',
        'sucai_report_type_name' => '类型名称',
        'sucai_report_type_desc' => '描述',
    ];
}
