<?php

namespace app\admin\controller;

/**
 * 小程序版本上传记录（后台）
 */
class MiniUpload extends AdminCrud
{
    protected $table = 'mini_upload';
    protected $pk = 'mini_upload_id';
    protected $likeFields = ['version_id'];
    protected $defaultOrder = 'mini_upload_id desc';
    protected $exportTitles = [
        'mini_upload_id' => '编号',
        'version_id'     => '版本号',
        'version_desc'   => '版本描述',
        'createtime'     => '上传时间',
    ];
}
