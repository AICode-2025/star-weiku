<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 邀请助力记录（后台）
 */
class InviteRecord extends AdminCrud
{
    protected $table = 'invite_record';
    protected $pk = 'invite_record_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,hu.nickname as help_nickname,s.sucai_content';
    protected $searchFields = ['user_id', 'help_user_id', 'sucai_id'];
    protected $relationLike = [
        'nickname'      => 'u.nickname',
        'help_nickname' => 'hu.nickname',
        'sucai_content' => 's.sucai_content',
    ];
    protected $defaultOrder = 't.invite_record_id desc';
    protected $exportTitles = [
        'invite_record_id' => '编号',
        'nickname'         => '用户',
        'help_nickname'    => '助力用户',
        'sucai_content'    => '素材',
        'create_time'      => '时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('invite_record')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('user hu', 'hu.user_id = t.help_user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }
}
