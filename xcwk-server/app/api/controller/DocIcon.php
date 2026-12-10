<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 文档图标
 * 契约：/DocIcon/findList
 * 输出按原版：doc_ext（带点）/ doc_icon_text / doc_icon_color / doc_icon_text_color
 */
class DocIcon extends Common
{
    public function findList()
    {
        $list = Db::name('doc_icon')->order('sort asc, doc_icon_id asc')->select()->toArray();

        return $this->ok([
            'data'  => array_map([$this, 'mapDocIcon'], $list),
            'total' => count($list),
        ]);
    }
}
