<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 素材举报（后台）
 */
class SucaiReport extends AdminCrud
{
    protected $table = 'sucai_report';
    protected $pk = 'sucai_report_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,s.sucai_content,rt.sucai_report_type_name';
    protected $searchFields = ['sucai_report_type_id', 'status', 'sucai_id', 'user_id'];
    protected $relationLike = [
        'nickname'      => 'u.nickname',
        'sucai_content' => 's.sucai_content',
    ];
    protected $defaultOrder = 't.sucai_report_id desc';
    protected $fieldMap = [
        'sucai_report_reason' => 'reason',
        'createtime'          => 'create_time',
    ];
    protected $exportTitles = [
        'sucai_report_id'         => '编号',
        'nickname'                => '举报人',
        'sucai_content'           => '被举报素材',
        'sucai_report_type_name'  => '举报类型',
        'sucai_report_reason'     => '举报理由',
        'status'                  => '处理状态',
        'createtime'              => '举报时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('sucai_report')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->leftJoin('sucai_report_type rt', 'rt.sucai_report_type_id = t.sucai_report_type_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    public function getFieldList()
    {
        $types = Db::name('sucai_report_type')->where('app_id', AppContext::id())->field('sucai_report_type_id as val,sucai_report_type_name as `key`')->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => ['sucai_report_type_ids' => $types]]);
    }
}
