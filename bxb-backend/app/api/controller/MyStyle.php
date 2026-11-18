<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 主题样式
 * 契约：/MyStyle/findDefault
 * 原版：JSON.parse(res.my_style_content) —— data 直接是样式对象
 */
class MyStyle extends Common
{
    public function findDefault()
    {
        $appId = $this->appId;

        $style = Db::name('my_style')
            ->where('app_id', $appId)->where('is_current_style', 1)->find();

        if (!$style) {
            $style = Db::name('my_style')->where('app_id', $appId)
                ->order('my_style_id asc')->find();
        }

        if (!$style) {
            $style = [
                'my_style_id'      => 0,
                'name'             => '默认主题',
                'my_style_content' => '{}',
                'is_current'       => 1,
            ];
        }

        $style['my_style_content'] = (string) ($style['my_style_content'] ?? $style['content'] ?? '{}');
        $style['content']          = $style['my_style_content'];

        return $this->ok($style);
    }
}
