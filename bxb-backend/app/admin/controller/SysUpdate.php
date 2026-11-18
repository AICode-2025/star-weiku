<?php

namespace app\admin\controller;

/**
 * 系统升级记录（后台）
 */
class SysUpdate extends AdminCrud
{
    protected $table = 'sys_update';
    protected $pk = 'sys_update_id';
    protected $likeFields = ['sys_update_no'];
    protected $defaultOrder = 'sys_update_id desc';
    protected $exportTitles = [
        'sys_update_id'   => '编号',
        'sys_update_no'   => '版本号',
        'sys_update_desc' => '更新内容',
        'createtime'      => '升级时间',
    ];
}
