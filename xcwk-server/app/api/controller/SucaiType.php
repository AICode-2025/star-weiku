<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 素材类型
 *
 * 契约：
 *   /SucaiType/findList  列表（公开）
 *   /SucaiType/find      单条（公开）
 *
 * 说明：老包后台「素材管理 - 类型」对应 cd_sucai_type；
 *       本仓此前只有后台页面与素材表单的类型下拉，接口层缺失，
 *       ZWXC-Star 侧未调用，故此前未暴露。
 */
class SucaiType extends Common
{
    public function findList()
    {
        $appId = $this->appId;

        $list = Db::name('sucai_type')
            ->where('app_id', $appId)
            ->order('sort asc, sucai_type_id asc')
            ->select()->toArray();

        return $this->ok([
            'data'  => array_map([$this, 'mapType'], $list),
            'total' => count($list),
        ]);
    }

    public function find()
    {
        $id = (int) $this->request->param('sucai_type_id', 0);
        if ($id <= 0) {
            return $this->ajaxReturn($this->errorCode, '参数错误');
        }

        $row = Db::name('sucai_type')
            ->where('sucai_type_id', $id)
            ->where('app_id', $this->appId)
            ->find();

        if (empty($row)) {
            return $this->ajaxReturn($this->errorCode, '数据不存在');
        }

        return $this->ok(['data' => $this->mapType($row)]);
    }

    private function mapType(array $row): array
    {
        return [
            'sucai_type_id'   => (int) ($row['sucai_type_id'] ?? 0),
            'sucai_type_name' => (string) ($row['sucai_type_name'] ?? ''),
            'sort'            => (int) ($row['sort'] ?? 0),
        ];
    }
}
