<?php

namespace app\admin\controller;

/**
 * 页面模板（后台，模板市场展示用）
 */
class Template extends AdminCrud
{
    protected $table = 'template';
    protected $pk = 'template_id';
    protected $searchFields = ['template_price'];
    protected $likeFields = ['template_name'];
    protected $defaultOrder = 'template_id desc';
    protected $exportTitles = [
        'template_id'    => '编号',
        'template_name'  => '模板名称',
        'template_price' => '价格',
        'createtime'     => '创建时间',
    ];
}
