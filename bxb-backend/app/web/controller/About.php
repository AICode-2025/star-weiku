<?php

namespace app\web\controller;

use think\facade\View;

/**
 * 单页 / 文章栏目页（路由：/web/about/:class_id）
 *
 * 说明：原版 about/:class_id 指向 CMS 栏目单页（cd_catagory），本项目未建文章表，
 *       此处复用文章列表模板渲染，保证路由与页面可用。
 */
class About extends Base
{
    public function index()
    {
        $classId = (int) $this->request->param('class_id', 0);

        $this->setTitle('关于我们 - ' . $this->conf('site_title'), $this->conf('site_intro'));

        View::assign([
            'class_id'     => $classId,
            'classInfo'    => [
                'class_id'    => $classId,
                'class_name'  => '关于我们',
                'description' => $this->conf('site_intro'),
            ],
            'catagoryList' => [],
            'orderList'    => [
                ['type' => 'new', 'name' => '最新', 'icon' => 'el-icon-time'],
                ['type' => 'hot', 'name' => '最热', 'icon' => 'el-icon-view'],
            ],
            'order'        => 'new',
            'topic'        => ['sucai_topic_id' => ''],
            'viewList'     => json_encode([], JSON_UNESCAPED_UNICODE),
            'totalCount'   => 0,
            'keywordTotal' => 0,
            'keywords'     => [],
            'keywordsJson' => json_encode([], JSON_UNESCAPED_UNICODE),
        ]);

        return view('index/view_list');
    }
}
