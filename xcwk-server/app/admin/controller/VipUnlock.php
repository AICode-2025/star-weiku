<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 会员额度解锁记录（后台）
 */
class VipUnlock extends AdminCrud
{
    protected $table = 'vip_unlock';
    protected $pk = 'vip_unlock_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,s.sucai_content';
    protected $searchFields = ['user_id', 'sucai_id'];
    protected $relationLike = [
        'nickname'      => 'u.nickname',
        'sucai_content' => 's.sucai_content',
    ];
    protected $defaultOrder = 't.vip_unlock_id desc';
    protected $fieldMap = ['createtime' => 'create_time'];
    protected $exportTitles = [
        'vip_unlock_id' => '编号',
        'nickname'      => '用户',
        'sucai_content' => '素材',
        'createtime'    => '解锁时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('vip_unlock')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
