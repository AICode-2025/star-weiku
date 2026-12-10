<?php

namespace app\web\controller;

use think\facade\View;

/**
 * 分类首页 / 分类素材列表
 */
class SucaiCat extends Base
{
    /**
     * 分类首页（路由：/web/cat_index）
     */
    public function catIndex()
    {
        $this->setTitle('全部分类 - ' . $this->conf('site_title'));

        return view('index/cat_index');
    }

    /**
     * 分类素材列表（路由：/web/sucai_cat?sucai_cat_id=&order=&page=&limit=）
     */
    public function index()
    {
        $catId  = (int) $this->request->param('sucai_cat_id', 0);
        $order  = (string) $this->request->param('order', 'new');
        $page   = max(1, (int) $this->request->param('page', 1));
        $limit  = min(48, max(1, (int) $this->request->param('limit', 12)));

        $topList = $this->catListFlat();
        $path    = $catId > 0 ? $this->catPath($catId) : [];

        $first  = $path[0] ?? null;
        $second = $path[1] ?? null;
        $third  = $path[2] ?? null;
        $fourth = $path[3] ?? null;

        $firstId  = $first ? (int) $first['sucai_cat_id'] : 0;
        $secondId = $second ? (int) $second['sucai_cat_id'] : 0;
        $thirdId  = $third ? (int) $third['sucai_cat_id'] : 0;
        $fourthId = $fourth ? (int) $fourth['sucai_cat_id'] : 0;

        $secondTree = $this->childrenOf($firstId);
        $thirdTree  = $this->childrenOf($secondId);
        $fourthTree = $this->childrenOf($thirdId);

        [$list, $total] = $this->sucaiPage([
            'sucai_cat_id' => $catId,
            'order'        => $order,
        ], $page, $limit);

        $currentCatName = $catId > 0 ? ($path ? $path[count($path) - 1]['sucai_cat_name'] : '全部素材') : '全部素材';

        $this->setTitle($currentCatName . ' - ' . $this->conf('site_title'), $this->conf('site_intro'), $currentCatName);

        View::assign([
            'catList'         => $topList,
            'catListJson'     => json_encode($topList, JSON_UNESCAPED_UNICODE),
            'secondCatListJson' => json_encode($secondTree, JSON_UNESCAPED_UNICODE),
            'thirdCatListJson'  => json_encode($thirdTree, JSON_UNESCAPED_UNICODE),
            'fourthCatListJson' => json_encode($fourthTree, JSON_UNESCAPED_UNICODE),
            'firstSelectedId'  => $firstId,
            'secondSelectedId' => $secondId,
            'thirdSelectedId'  => $thirdId,
            'fourthSelectedId' => $fourthId,
            // 原版模板中「全部分类」链接使用的拼写别名
            'firstSeletedId'   => $firstId,
            'secondSeletedId'  => $secondId,
            'thirdSeletedId'   => $thirdId,
            'firstHasChild'    => $secondTree ? 1 : 0,
            'secondHasChild'   => $thirdTree ? 1 : 0,
            'thirdHasChild'    => $fourthTree ? 1 : 0,
            'currentCatName'   => $currentCatName,
            'orderList'        => $this->orderList(),
            'order'            => $order,
            'sucai_cat_id'     => $catId,
            'sucaiList'        => json_encode($list, JSON_UNESCAPED_UNICODE),
            'totalCount'       => $total,
        ]);

        return view('index/cat_list');
    }

    /** 直属子分类 */
    protected function childrenOf($pid)
    {
        $pid = (int) $pid;
        if ($pid <= 0) {
            return [];
        }

        $out = [];
        foreach ($this->catListFlat() as $item) {
            if ((int) $item['pid'] === $pid) {
                $out[] = $item;
            }
        }

        return $out;
    }
}
