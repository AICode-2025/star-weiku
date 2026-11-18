<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 会员升级记录（后台）
 */
class UserUpgrade extends AdminCrud
{
    protected $table = 'user_upgrade';
    protected $pk = 'user_upgrade_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,u.headimg,ov.name as orin_vip_name,nv.name as new_vip_name';
    protected $searchFields = ['user_id', 'orin_vip_id', 'new_vip_id'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.user_upgrade_id desc';
    protected $fieldMap = ['createtime' => 'create_time'];
    protected $exportTitles = [
        'user_upgrade_id' => '编号',
        'nickname'        => '用户',
        'orin_vip_name'   => '原等级',
        'new_vip_name'    => '新等级',
        'user_score'      => '消耗积分',
        'createtime'      => '升级时间',
    ];

    protected function baseQuery()
    {
        return Db::name('user_upgrade')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('vip ov', 'ov.vip_id = t.orin_vip_id')
            ->leftJoin('vip nv', 'nv.vip_id = t.new_vip_id')
            ->field($this->listFields);
    }

    public function getFieldList()
    {
        $vips = Db::name('vip')->field('vip_id as val,name as `key`')->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => ['vip_ids' => $vips]]);
    }
}
