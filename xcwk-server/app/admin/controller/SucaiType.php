<?php

namespace app\admin\controller;

/**
 * 素材类型（后台）
 */
class SucaiType extends AdminCrud
{
    protected $table = 'sucai_type';
    protected $pk = 'sucai_type_id';
    protected $likeFields = ['sucai_type_name'];
    protected $defaultOrder = 'sort asc, sucai_type_id asc';
    protected $exportTitles = [
        'sucai_type_id'   => '编号',
        'sucai_type_name' => '类型名称',
    ];
}
