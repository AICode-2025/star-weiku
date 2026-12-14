<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 社群
 *
 * 契约：
 *   /SocialGroup/findList  列表（公开）
 *   /SocialGroup/find      单条（公开，按 social_group_id）
 *
 * 背景：老包有独立 api 控制器 SocialGroup，本仓此前缺失。
 *       后台「社群管理」页面与素材表单的社群下拉（Sucai::optionPairs）都在，
 *       但接口层没有出口，客户端拿不到群二维码/描述/链接。
 *
 * 字段：cd_social_group 已含 name / qrcode / status，
 *       以及 2026-12-14 补回的 social_group_keyword / social_group_desc / social_group_url。
 */
class SocialGroup extends Common
{
    public function findList()
    {
        $appId = $this->appId;

        $list = Db::name('social_group')
            ->where('app_id', $appId)
            ->where('status', 1)
            ->order('social_group_id asc')
            ->select()->toArray();

        return $this->ok([
            'data'  => array_map([$this, 'mapGroup'], $list),
            'total' => count($list),
        ]);
    }

    public function find()
    {
        $id = (int) $this->request->param('social_group_id', 0);
        if ($id <= 0) {
            return $this->ajaxReturn($this->errorCode, '参数错误');
        }

        $row = Db::name('social_group')
            ->where('social_group_id', $id)
            ->where('app_id', $this->appId)
            ->find();

        if (empty($row)) {
            return $this->ajaxReturn($this->errorCode, '数据不存在');
        }

        return $this->ok(['data' => $this->mapGroup($row)]);
    }

    private function mapGroup(array $row): array
    {
        return [
            'social_group_id'      => (int) ($row['social_group_id'] ?? 0),
            'name'                 => (string) ($row['name'] ?? ''),
            'qrcode'               => (string) ($row['qrcode'] ?? ''),
            'keyword'              => (string) ($row['social_group_keyword'] ?? ''),
            'desc'                 => (string) ($row['social_group_desc'] ?? ''),
            'url'                  => (string) ($row['social_group_url'] ?? ''),
            'status'               => (int) ($row['status'] ?? 0),
        ];
    }
}
