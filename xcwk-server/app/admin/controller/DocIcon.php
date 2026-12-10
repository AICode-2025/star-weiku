<?php

namespace app\admin\controller;

/**
 * 文档图标（后台）
 */
class DocIcon extends AdminCrud
{
    protected $table = 'doc_icon';
    protected $pk = 'doc_icon_id';
    protected $searchFields = ['doc_ext'];
    protected $likeFields = ['doc_icon_text'];
    protected $defaultOrder = 'sort asc, doc_icon_id asc';
    protected $fieldMap = [
        'doc_ext'             => 'ext',
        'doc_icon_text'       => 'icon',
        'doc_icon_text_color' => 'color',
        'doc_icon_sort'       => 'sort',
    ];
    protected $exportTitles = [
        'doc_icon_id'         => '编号',
        'doc_ext'             => '扩展名',
        'doc_icon_text'       => '图标文字',
        'doc_icon_text_color' => '文字颜色',
        'sort'                => '排序',
    ];
}
