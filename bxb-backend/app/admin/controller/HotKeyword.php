<?php

namespace app\admin\controller;

/**
 * 热搜关键词（后台）
 */
class HotKeyword extends AdminCrud
{
    protected $table = 'hot_keyword';
    protected $pk = 'hot_keyword_id';
    protected $searchFields = ['status'];
    protected $likeFields = ['hot_keyword_name'];
    protected $defaultOrder = 'sort desc, hot_keyword_id desc';
    protected $fieldMap = [
        'createtime' => 'create_time',
    ];
    protected $exportTitles = [
        'hot_keyword_id'    => '编号',
        'hot_keyword_name'  => '关键词',
        'hot_keyword_count' => '搜索次数',
        'createtime'        => '创建时间',
    ];
}
