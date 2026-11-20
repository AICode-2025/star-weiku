<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 分润记录（后台）
 */
class RebateRecord extends AdminCrud
{
    protected $table = 'rebate_record';
    protected $pk = 'rebate_record_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,ru.nickname as rebate_nickname,s.sucai_content';
    protected $searchFields = ['rebate_type', 'user_id', 'rebate_user_id', 'sucai_id'];
    protected $likeFields = ['order_no'];
    protected $relationLike = [
        'nickname'        => 'u.nickname',
        'rebate_nickname' => 'ru.nickname',
    ];
    protected $defaultOrder = 't.rebate_record_id desc';
    protected $fieldMap = [
        'rebate_time' => 'create_time',
    ];
    protected $exportTitles = [
        'order_no'        => '订单号',
        'nickname'        => '下单用户',
        'rebate_nickname' => '获分润用户',
        'rebate_item'     => '分润层级',
        'rebate_money'    => '分润金额',
        'rebate_type'     => '类型',
        'rebate_time'     => '时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('rebate_record')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('user ru', 'ru.user_id = t.rebate_user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
