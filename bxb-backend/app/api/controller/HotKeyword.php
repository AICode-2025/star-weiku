<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 热搜词
 * 契约：/HotKeyword/getTopHotKeyword  /HotKeyword/updateHotKeyword
 */
class HotKeyword extends Common
{
    public function getTopHotKeyword()
    {
        $appId = $this->appId;

        $list = Db::name('hot_keyword')
            ->where('app_id', $appId)
            ->where('status', 1)
            ->order('sort desc, hot_keyword_id desc')
            ->limit(10)->select()->toArray();

        return $this->ajaxReturn(config('my.successCode'), 'ok', ['data' => $list]);
    }

    public function updateHotKeyword()
    {
        $keyword  = trim((string) $this->request->param('keyword', ''));
        $appId    = $this->appId;

        if ($keyword === '' || mb_strlen($keyword) > 50) {
            return $this->ajaxReturn(config('my.successCode'), 'ok');
        }

        $exists = Db::name('hot_keyword')->where('hot_keyword_name', $keyword)->where('app_id', $appId)->find();
        if ($exists) {
            Db::name('hot_keyword')->where('hot_keyword_id', $exists['hot_keyword_id'])->update([
                'hot_keyword_count' => Db::raw('hot_keyword_count+1'),
                'sort'              => Db::raw('sort+1'),
            ]);
        } else {
            Db::name('hot_keyword')->insert([
                'hot_keyword_name'  => $keyword,
                'hot_keyword_count' => 1,
                'sort'              => 1,
                'status'            => 1,
                'app_id'            => $appId,
                'create_time'       => time(),
            ]);
        }

        return $this->ajaxReturn(config('my.successCode'), 'ok');
    }
}
