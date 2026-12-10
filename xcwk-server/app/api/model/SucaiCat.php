<?php

namespace app\api\model;

use think\Model;

class SucaiCat extends Model
{
    protected $name = 'sucai_cat';
    protected $pk   = 'sucai_cat_id';
    protected $autoWriteTimestamp = false;

    public function sucai()
    {
        return $this->hasMany(Sucai::class, 'sucai_cat_id', 'sucai_cat_id');
    }

    /** 取树形分类 */
    public static function tree(int $appId = 1, int $pid = 0): array
    {
        $list = self::where('app_id', $appId)
            ->where('status', 1)
            ->order('sort desc, sucai_cat_id asc')
            ->select()
            ->toArray();

        return self::buildTree($list, $pid);
    }

    private static function buildTree(array $list, int $pid): array
    {
        $tree = [];
        foreach ($list as $item) {
            if ((int) $item['pid'] === $pid) {
                $children = self::buildTree($list, (int) $item['sucai_cat_id']);
                if ($children) {
                    $item['children'] = $children;
                }
                $tree[] = $item;
            }
        }
        return $tree;
    }
}
