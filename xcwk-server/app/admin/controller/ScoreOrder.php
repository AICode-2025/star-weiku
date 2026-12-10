<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 积分兑换订单（后台）
 */
class ScoreOrder extends AdminCrud
{
    protected $table = 'score_order';
    protected $pk = 'score_order_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,s.sucai_content';
    protected $searchFields = ['user_id', 'sucai_id', 'status'];
    protected $relationLike = [
        'nickname'      => 'u.nickname',
        'sucai_content' => 's.sucai_content',
    ];
    protected $defaultOrder = 't.score_order_id desc';
    protected $fieldMap = [
        'sucai_score' => 'score',
        'createtime'  => 'create_time',
    ];
    protected $exportTitles = [
        'score_order_id' => '编号',
        'nickname'       => '用户',
        'sucai_content'  => '素材',
        'sucai_score'    => '消耗积分',
        'status'         => '状态',
        'createtime'     => '兑换时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('score_order')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
