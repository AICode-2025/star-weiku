<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 用户关注（后台）
 */
class Subscribe extends AdminCrud
{
    protected $table = 'subscribe';
    protected $pk = 'subscribe_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,su.nickname as subscribe_nickname';
    protected $searchFields = ['user_id', 'subscribe_user_id'];
    protected $relationLike = [
        'nickname'           => 'u.nickname',
        'subscribe_nickname' => 'su.nickname',
    ];
    protected $defaultOrder = 't.subscribe_id desc';
    protected $fieldMap = ['createtime' => 'create_time'];
    protected $exportTitles = [
        'subscribe_id'      => '编号',
        'nickname'          => '用户',
        'subscribe_nickname' => '关注对象',
        'createtime'        => '关注时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('subscribe')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('user su', 'su.user_id = t.subscribe_user_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
