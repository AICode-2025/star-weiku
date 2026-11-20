<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 用户收藏（后台）
 */
class UserFav extends AdminCrud
{
    protected $table = 'user_fav';
    protected $pk = 'user_fav_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,s.sucai_content';
    protected $searchFields = ['user_id', 'sucai_id'];
    protected $relationLike = [
        'nickname'      => 'u.nickname',
        'sucai_content' => 's.sucai_content',
    ];
    protected $defaultOrder = 't.user_fav_id desc';
    protected $fieldMap = ['createtime' => 'create_time'];
    protected $exportTitles = [
        'user_fav_id'   => '编号',
        'nickname'      => '用户',
        'sucai_content' => '素材',
        'createtime'    => '收藏时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('user_fav')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
