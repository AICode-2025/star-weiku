<?php

namespace app\admin\controller;

/**
 * 上传配置（后台）
 */
class Uploadconfig extends AdminCrud
{
    protected $table = 'upload_config';
    protected $pk = 'id';
    protected $searchFields = ['thumb_status', 'thumb_type', 'upload_replace'];
    protected $likeFields = ['title'];
    protected $defaultOrder = 'id asc';

    protected $exportTitles = [
        'id'             => '编号',
        'title'          => '配置名称',
        'upload_replace' => '覆盖同名',
        'thumb_status'   => '缩图开关',
        'thumb_width'    => '宽度',
        'thumb_height'   => '高度',
        'thumb_type'     => '缩图方式',
    ];
}
