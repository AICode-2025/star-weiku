<?php

namespace app\admin\controller;

/**
 * 会员套餐（后台）
 *
 * cd_vip 无 vip_icon 列，图标字段暂无落点（见 PENDING）。
 */
class Vip extends AdminCrud
{
    protected $table = 'vip';
    protected $pk = 'vip_id';
    protected $searchFields = ['status', 'level'];
    protected $likeFields = ['vip_name'];
    protected $defaultOrder = 'sort asc, level asc, vip_id asc';
    protected $fieldMap = [
        'vip_name'     => 'name',
        'vip_level'    => 'level',
        'vip_price'    => 'price',
        'validity_day' => 'days',
        'createtime'   => 'create_time',
    ];
    protected $exportTitles = [
        'vip_id'        => '编号',
        'vip_name'      => '套餐名称',
        'vip_level'     => '等级',
        'vip_price'     => '价格',
        'validity_day'  => '有效天数',
        'free_times'    => '免费次数',
        'bonus_score'   => '赠送积分',
        'status'        => '状态',
    ];
}
