<?php

namespace app\web\controller;

use think\facade\Db;
use think\facade\View;

/**
 * 首页 / 站点地图
 */
class Index extends Base
{
    /**
     * 首页（路由：/web/）
     */
    public function index()
    {
        $limit = 8;
        [$list, $total] = $this->sucaiPage(['order' => 'new'], 1, $limit);

        // 现库沿用 xhcms 原始列 hot_keyword_name，兼容 schema_p2 的 keyword
        $hotRows = Db::name('hot_keyword')
            ->where('status', 1)
            ->where('tenant_id', $this->tenantId)
            ->order('sort asc, hot_keyword_id asc')
            ->limit(10)
            ->select()
            ->toArray();
        $hotKeywords = [];
        foreach ($hotRows as $hotRow) {
            $word = trim((string) ($hotRow['hot_keyword_name'] ?? ($hotRow['keyword'] ?? '')));
            if ($word !== '') {
                $hotKeywords[] = $word;
            }
        }

        $this->setTitle($this->conf('site_title'), $this->conf('site_intro'));

        View::assign([
            'sucaiList'          => json_encode($list, JSON_UNESCAPED_UNICODE),
            'totalCount'         => $total,
            'hotKeywords'        => json_encode($hotKeywords ?: [], JSON_UNESCAPED_UNICODE),
            'is_show_type_intro' => 1,
            'sucaiTypeList'      => $this->sucaiTypeList(),
        ]);

        return view('index/index');
    }

    /**
     * 站点地图（路由：/web/sitemap）
     */
    public function sitemap()
    {
        $this->setTitle('网站地图 - ' . $this->conf('site_title'));

        return view('index/sitemap');
    }

    /**
     * 素材类型（首页类型介绍）
     */
    protected function sucaiTypeList()
    {
        $rows = Db::name('sucai_type')->order('sort asc, sucai_type_id asc')->select()->toArray();

        $icons = [
            1 => 'image_icon.png',
            2 => 'video_icon.png',
            3 => 'audio_icon.png',
            4 => 'doc_icon.png',
            5 => 'pan_icon.png',
        ];
        $desc = [
            1 => '图文素材一键复制转发',
            2 => '视频素材在线播放试看',
            3 => '音频素材在线试听下载',
            4 => '文档素材在线预览下载',
            5 => '网盘资源提取码交付',
        ];

        $list = [];
        foreach ($rows as $row) {
            $id    = (int) $row['sucai_type_id'];
            $list[] = [
                'sucai_type_id'   => $id,
                'sucai_type_name' => $row['sucai_type_name'] ?? ($row['name'] ?? ''),
                'sucai_type_desc' => $desc[$id] ?? '',
                'type_icon'       => '/static/pc/images/sucai_type/' . ($icons[$id] ?? 'image_icon.png'),
                'sucaiList'       => [],
            ];
        }

        return $list;
    }
}
