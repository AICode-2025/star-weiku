<?php

namespace app\web\controller;

use think\facade\View as ViewFacade;


/**
 * 文章（原版 CMS 内容模块）
 *
 * 说明：本项目数据库未建 cd_catagory / cd_content 表（见 docs/shared/PENDING.md），
 *       为满足「路由可访问 + 页面可渲染」，此处以空数据渲染，文章模块接入需先补表。
 */
class View extends Base
{
    /**
     * 文章详情（路由：/web/view/:content_id）
     */
    public function index()
    {
        $contentId = (int) $this->request->param('content_id', 0);

        $this->setTitle('文章详情 - ' . $this->conf('site_title'));

        ViewFacade::assign([
            'content_id' => $contentId,
            'class_name' => '文章',
            'position'   => '<a href="' . $this->webPrefix . '/">首页</a> &gt; 文章',
            'info'       => [
                'content_id'  => $contentId,
                'title'       => '文章模块暂未启用',
                'description' => '',
                'detail'      => '<p>当前站点尚未接入文章（CMS 内容）模块，该页面用于保留原版路由与模板结构。</p>',
                'create_time' => time(),
                'views'       => 0,
            ],
            'otherList'  => [],
        ]);

        return view('index/view');
    }

    /**
     * 文章列表（路由：/web/view_list?class_id=）
     */
    public function viewList()
    {
        $classId = (int) $this->request->param('class_id', 0);
        $order   = (string) $this->request->param('order', 'new');
        $page    = max(1, (int) $this->request->param('page', 1));
        $limit   = min(48, max(1, (int) $this->request->param('limit', 10)));

        $this->setTitle('文章列表 - ' . $this->conf('site_title'));

        ViewFacade::assign([
            'class_id'      => $classId,
            'classInfo'     => [
                'class_id'    => $classId,
                'class_name'  => '文章列表',
                'description' => '文章模块暂未启用',
            ],
            'catagoryList'  => [],
            'orderList'     => $this->articleOrderList(),
            'order'         => $order,
            'topic'         => ['sucai_topic_id' => ''],
            'viewList'      => json_encode([], JSON_UNESCAPED_UNICODE),
            'totalCount'    => 0,
            'keywordTotal'  => 0,
            'keywords'      => [],
            'keywordsJson'  => json_encode([], JSON_UNESCAPED_UNICODE),
            'page'          => $page,
            'limit'         => $limit,
        ]);

        return view('index/view_list');
    }

    /**
     * 文章搜索（路由：/web/view_search?keyword=）
     */
    public function search()
    {
        $keyword = trim((string) $this->request->param('keyword', ''));
        $order   = (string) $this->request->param('order', 'new');
        $page    = max(1, (int) $this->request->param('page', 1));
        $limit   = min(48, max(1, (int) $this->request->param('limit', 10)));

        $this->setTitle('文章搜索 - ' . $this->conf('site_title'));

        ViewFacade::assign([
            'keyword'      => $keyword,
            'class_id'     => (int) $this->request->param('class_id', 0),
            'orderList'    => $this->articleOrderList(),
            'order'        => $order,
            'topic'        => ['sucai_topic_id' => ''],
            'viewList'     => json_encode([], JSON_UNESCAPED_UNICODE),
            'totalCount'   => 0,
            'keywordTotal' => 0,
            'keywords'     => [],
            'keywordsJson' => json_encode([], JSON_UNESCAPED_UNICODE),
            'page'         => $page,
            'limit'        => $limit,
        ]);

        return view('index/view_search');
    }

    /**
     * 文章列表 JSON（视图 loadMore 调用：/web/View/findList）
     */
    public function findList()
    {
        return $this->jsonOk([]);
    }

    protected function articleOrderList()
    {
        return [
            ['type' => 'new', 'name' => '最新', 'icon' => 'el-icon-time'],
            ['type' => 'hot', 'name' => '最热', 'icon' => 'el-icon-view'],
        ];
    }
}
