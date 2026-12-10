<?php

namespace app\api\controller;

use app\api\model\SucaiCat as SucaiCatModel;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 素材分类接口
 * 契约：/SucaiCat/find  /SucaiCat/findList  /SucaiCat/getCatTree
 * 输出字段按原版：sucai_cat_name / sucai_cat_icon / sucai_cat_status ...
 */
class SucaiCat extends Common
{
    /** 分类详情（原版：res 直接赋给变量） */
    public function find()
    {
        $catId = (int) $this->request->param('sucai_cat_id', 0);
        if ($catId <= 0) {
            throw new ValidateException('缺少 sucai_cat_id');
        }
        $cat = Db::name('sucai_cat')->where('sucai_cat_id', $catId)->find();
        if (!$cat) {
            throw new ValidateException('分类不存在');
        }

        $data = $this->mapCat($cat);
        $data['cat'] = $data;

        return $this->ok($data);
    }

    /** 分类列表（平铺） */
    public function findList()
    {
        $appId    = $this->appId;
        $pid      = $this->request->param('pid', null);
        $status   = $this->request->param('sucai_cat_status', 1);
        $limit    = (int) $this->request->param('limit', 0);

        $query = Db::name('sucai_cat')->where('app_id', $appId);
        if ($status !== '' && $status !== null) {
            $query->where('status', (int) $status);
        }
        if ($pid !== null && $pid !== '') {
            $query->where('pid', (int) $pid);
        }

        $query->order('sort desc, sucai_cat_id asc');
        if ($limit > 0) {
            $query->limit(min(500, $limit));
        }

        $list = array_map([$this, 'mapCat'], $query->select()->toArray());

        return $this->ok(['data' => $list, 'total' => count($list)]);
    }

    /** 分类树 */
    public function getCatTree()
    {
        $appId    = $this->appId;
        $tree     = $this->mapTree(SucaiCatModel::tree($appId));

        return $this->ok(['data' => $tree]);
    }

    /** 树节点也要输出原版字段名（原版子级键名是 child） */
    private function mapTree(array $nodes): array
    {
        $out = [];
        foreach ($nodes as $node) {
            $node     = $this->mapCat($node);
            $children = $node['children'] ?? $node['child'] ?? [];
            $node['child']    = $this->mapTree($children);
            $node['children'] = $node['child'];
            $out[] = $node;
        }

        return $out;
    }
}
