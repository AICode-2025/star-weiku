<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 浏览记录
 * 契约：/ViewLog/add
 */
class ViewLog extends Common
{
    public function add()
    {
        // 公开接口：有 token 才记录 user_id
        $uid = $this->optionalUid();
        $sid = (int) $this->request->param('sucai_id', 0);
        if ($sid <= 0) {
            return $this->ok(1);
        }

        Db::name('view_log')->insert([
            'user_id'     => $uid,
            'sucai_id'    => $sid,
            'ip'          => $this->request->ip(),
            'app_id'      => $this->appId,
            'create_time' => time(),
        ]);

        return $this->ok(1);
    }
}
