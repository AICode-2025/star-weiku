<?php

namespace app\api\controller;

use think\facade\Db;

/**
 * 浏览记录
 * 契约：/ViewLog/add
 *
 * 两种埋点共用本接口（参考源即如此，见 wxapp/pages/resource/index.js 的 addViewLog({view_page})）：
 * - 素材浏览：传 sucai_id
 * - 页面访问：传 view_page
 * 两者都为空时直接返回成功，不落库。
 */
class ViewLog extends Common
{
    public function add()
    {
        // 公开接口：有 token 才记录 user_id
        $uid     = $this->optionalUid();
        $sid     = (int) $this->request->param('sucai_id', 0);
        $viewPage = trim((string) $this->request->param('view_page', ''));
        if ($sid <= 0 && $viewPage === '') {
            return $this->ok(1);
        }

        Db::name('view_log')->insert([
            'user_id'     => $uid,
            'sucai_id'    => $sid,
            'view_page'   => mb_substr($viewPage, 0, 250),
            'user_agent'  => mb_substr((string) $this->request->header('user-agent', ''), 0, 500),
            'ip'          => $this->request->ip(),
            'app_id'      => $this->appId,
            'create_time' => time(),
        ]);

        return $this->ok(1);
    }
}
