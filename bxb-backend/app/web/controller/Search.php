<?php

namespace app\web\controller;

use think\facade\View;

/**
 * 素材搜索（路由：/web/search?keyword=&sucai_cat_id=&page=&limit=）
 */
class Search extends Base
{
    public function index()
    {
        $keyword = trim((string) $this->request->param('keyword', ''));
        $catId   = (int) $this->request->param('sucai_cat_id', 0);
        $page    = max(1, (int) $this->request->param('page', 1));
        $limit   = min(48, max(1, (int) $this->request->param('limit', 16)));

        [$list, $total] = $this->sucaiPage([
            'keyword'      => $keyword,
            'sucai_cat_id' => $catId,
            'order'        => 'new',
        ], $page, $limit);

        $title = $keyword !== '' ? '搜索：' . $keyword : '全部素材';
        $this->setTitle($title . ' - ' . $this->conf('site_title'), '搜索「' . $keyword . '」共 ' . $total . ' 条结果');

        View::assign([
            'keyword'      => $keyword,
            'sucai_cat_id' => $catId,
            'sucaiList'    => json_encode($list, JSON_UNESCAPED_UNICODE),
            'totalCount'   => $total,
        ]);

        return view('index/search');
    }
}
