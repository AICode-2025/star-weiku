<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 专题订单（后台）
 */
class TopicOrder extends AdminCrud
{
    protected $table = 'topic_order';
    protected $pk = 'topic_order_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,st.title as sucai_topic_title';
    protected $searchFields = ['pay_status', 'pay_type', 'user_id', 'sucai_topic_id'];
    protected $likeFields = ['topic_order_no'];
    protected $relationLike = [
        'nickname'         => 'u.nickname',
        'sucai_topic_title' => 'st.title',
    ];
    protected $defaultOrder = 't.topic_order_id desc';
    protected $fieldMap = [
        'topic_order_price' => 'price',
        'paytime'           => 'pay_time',
        'createtime'        => 'create_time',
    ];
    protected $exportTitles = [
        'topic_order_no'    => '订单号',
        'nickname'          => '用户',
        'sucai_topic_title' => '专题',
        'topic_order_price' => '金额',
        'pay_status'        => '支付状态',
        'paytime'           => '支付时间',
        'createtime'        => '下单时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('topic_order')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai_topic st', 'st.sucai_topic_id = t.sucai_topic_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
