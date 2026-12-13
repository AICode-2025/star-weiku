<?php

namespace app\web\controller;

use think\facade\Db;

/**
 * 前台首页
 * 对应老版 app\web\controller\Index + view\index\index.html
 *
 * 数据来源：cd_swiper（轮播）、cd_sucai_cat（一级分类）、cd_sucai（推荐素材）
 */
class Index extends Base
{
    /**
     * 首页
     */
    public function index()
    {
        $swipers = Db::name('swiper')
            ->where('tenant_id', $this->tenantId)
            ->where('status', 1)
            ->field('swiper_id,title,image,url')
            ->order('sort', 'desc')
            ->order('swiper_id', 'desc')
            ->limit(6)
            ->select()
            ->toArray();

        $cats = Db::name('sucai_cat')
            ->where('tenant_id', $this->tenantId)
            ->where('status', 1)
            ->where('pid', 0)
            ->field('sucai_cat_id,name,is_suggest')
            ->order('sort', 'asc')
            ->limit(12)
            ->select()
            ->toArray();

        // 推荐位优先，不足由最新素材补齐
        $list = $this->sucaiBaseQuery()
            ->order('is_top', 'desc')
            ->order('is_suggest', 'desc')
            ->order('sucai_id', 'desc')
            ->limit(12)
            ->select()
            ->toArray();

        $list = array_map([$this, 'formatSucai'], $list);

        return $this->render('index/index', [
            'swipers' => $swipers,
            'cats'    => $cats,
            'list'    => $list,
        ]);
    }

}
