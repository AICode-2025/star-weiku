<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 积分流水（后台）
 */
class ScoreRecord extends AdminCrud
{
    protected $table = 'score_record';
    protected $pk = 'score_record_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname';
    protected $searchFields = ['score_record_type', 'user_id'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.score_record_id desc';
    protected $fieldMap = [
        'get_score'         => 'score',
        'score_record_type' => 'type',
        'createtime'        => 'create_time',
    ];
    protected $exportTitles = [
        'score_record_id'   => '编号',
        'nickname'          => '用户',
        'get_score'         => '积分变动',
        'score_record_type' => '类型',
        'remark'            => '备注',
        'createtime'        => '时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('score_record')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
