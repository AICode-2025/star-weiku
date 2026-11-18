<?php

namespace app\admin\controller;

/**
 * 文件分组（后台）
 */
class FileCat extends AdminCrud
{
    protected $table = 'file_cat';
    protected $pk = 'file_cat_id';
    protected $likeFields = ['file_cat_name'];
    protected $defaultOrder = 'sort asc, file_cat_id asc';
    protected $exportTitles = [
        'file_cat_id'   => '编号',
        'file_cat_name' => '分组名称',
        'sort'          => '排序',
        'createtime'    => '创建时间',
    ];
}
