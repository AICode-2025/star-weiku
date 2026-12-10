<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 会员订单（后台）
 */
class VipOrder extends AdminCrud
{
    protected $table = 'vip_order';
    protected $pk = 'vip_order_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,v.name as vip_name';
    protected $searchFields = ['pay_status', 'pay_type', 'vip_id', 'user_id'];
    protected $likeFields = ['vip_order_no'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.vip_order_id desc';
    protected $fieldMap = [
        'vip_order_price' => 'price',
        'createtime'      => 'create_time',
    ];
    protected $exportTitles = [
        'vip_order_no'    => '订单号',
        'nickname'        => '用户',
        'vip_name'        => '会员套餐',
        'vip_order_price' => '金额',
        'pay_status'      => '支付状态',
        'pay_time'        => '支付时间',
        'createtime'      => '下单时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('vip_order')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('vip v', 'v.vip_id = t.vip_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    public function getFieldList()
    {
        $vips = Db::name('vip')->where('app_id', AppContext::id())->field('vip_id as val,name as `key`')->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => ['vip_ids' => $vips]]);
    }
}
