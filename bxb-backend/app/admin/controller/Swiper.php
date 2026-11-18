<?php

namespace app\admin\controller;

/**
 * 轮播图（后台）
 */
class Swiper extends AdminCrud
{
    protected $table = 'swiper';
    protected $pk = 'swiper_id';
    protected $searchFields = ['swiper_status'];
    protected $likeFields = ['swiper_url'];
    protected $defaultOrder = 'sort asc, swiper_id asc';
    protected $fieldMap = [
        'swiper_image'  => 'image',
        'swiper_url'    => 'url',
        'swiper_status' => 'status',
        'createtime'    => 'create_time',
    ];
    protected $exportTitles = [
        'swiper_id'     => '编号',
        'title'         => '标题',
        'swiper_image'  => '图片',
        'swiper_url'    => '链接',
        'sort'          => '排序',
        'swiper_status' => '状态',
        'createtime'    => '创建时间',
    ];
}
