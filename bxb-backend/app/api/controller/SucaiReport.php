<?php

namespace app\api\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 素材举报
 * 契约：/SucaiReport/add
 */
class SucaiReport extends Common
{
    public function add()
    {
        $uid    = (int) $this->request->userInfo;
        $sid    = (int) $this->request->param('sucai_id', 0);
        $typeId = (int) $this->request->param('sucai_report_type_id', 0);
        $reason = (string) $this->request->param('reason', '');

        if ($sid <= 0) {
            throw new ValidateException('缺少 sucai_id');
        }
        if ($typeId <= 0) {
            throw new ValidateException('请选择举报类型');
        }

        Db::name('sucai_report')->insert([
            'sucai_id'             => $sid,
            'user_id'              => $uid,
            'sucai_report_type_id' => $typeId,
            'reason'               => mb_substr($reason, 0, 500),
            'status'               => 0,
            'app_id'               => $this->appId,
            'create_time'          => time(),
        ]);

        return $this->ajaxReturn(config('my.successCode'), '举报已提交');
    }
}
