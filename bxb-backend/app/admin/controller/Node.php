<?php

namespace app\admin\controller;

/**
 * 菜单节点（后台）
 *
 * cd_node: id,title,val,pid,sortid,status,is_menu,icon
 */
class Node extends AdminCrud
{
    protected $table = 'node';
    protected $pk = 'id';
    protected $searchFields = ['status', 'is_menu', 'pid'];
    protected $likeFields = ['title', 'val'];
    protected $defaultOrder = 'sortid asc, id asc';
    protected $exportTitles = [
        'id'      => '编号',
        'title'   => '标题',
        'val'     => '路径',
        'pid'     => '父级',
        'sortid'  => '排序',
        'status'  => '状态',
        'is_menu' => '菜单',
    ];
}
