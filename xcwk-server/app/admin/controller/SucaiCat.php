<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 素材分类（后台）
 *
 * cd_sucai_cat 无 cover/icon 列，视图中的封面/图标字段暂无落点（见 PENDING）。
 */
class SucaiCat extends AdminCrud
{
    protected $table = 'sucai_cat';
    protected $pk = 'sucai_cat_id';
    protected $searchFields = ['sucai_cat_status', 'is_suggest'];
    protected $likeFields = ['sucai_cat_name'];
    protected $defaultOrder = 'sort asc, sucai_cat_id asc';
    protected $fieldMap = [
        'sucai_cat_name'   => 'name',
        'sucai_cat_sort'   => 'sort',
        'sucai_cat_status' => 'status',
        'sucai_cat_pid'    => 'pid',
        'createtime'       => 'create_time',
    ];
    protected $exportTitles = [
        'sucai_cat_id'     => '编号',
        'sucai_cat_name'   => '分类名称',
        'sucai_cat_sort'   => '排序',
        'sucai_cat_status' => '状态',
    ];

    /** 分类树（供素材表单选择） */
    public function getFieldList()
    {
        $rows = Db::name('sucai_cat')->where('app_id', AppContext::id())->order('sort asc,sucai_cat_id asc')->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => ['sucai_cat_ids' => $this->tree($rows, 0)]]);
    }

    private function tree(array $rows, int $pid): array
    {
        $tree = [];
        foreach ($rows as $row) {
            if ((int) $row['pid'] !== $pid) {
                continue;
            }
            $item = ['val' => (int) $row['sucai_cat_id'], 'key' => $row['name']];
            $children = $this->tree($rows, (int) $row['sucai_cat_id']);
            if ($children) {
                $item['children'] = $children;
            }
            $tree[] = $item;
        }

        return $tree;
    }
}
