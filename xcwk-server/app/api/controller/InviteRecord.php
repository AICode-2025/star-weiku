<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use app\api\service\MiniConfig;
use app\api\service\SubscribeMessageService;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 邀请助力
 * 契约：/InviteRecord/createInviteRecord  /InviteRecord/getUserDayHelpCount
 */
class InviteRecord extends Common
{
    public function createInviteRecord()
    {
        $helper = (int) $this->request->userInfo;          // 当前用户（助力者）
        $target = (int) $this->request->param('user_id', 0); // 被助力者
        $sid    = (int) $this->request->param('sucai_id', 0);

        if ($target <= 0) {
            $target = (int) $this->request->param('help_user_id', 0);
        }

        if ($target <= 0 || $sid <= 0) {
            throw new ValidateException('参数不完整');
        }
        if ($target === $helper) {
            throw new ValidateException('不能给自己助力');
        }

        $sucai = Db::name('sucai')->where('sucai_id', $sid)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }

        // 安全：被助力者必须是该素材的作者，防止前端指定任意 user_id 刷助力
        if ((int) $sucai['user_id'] !== $target) {
            throw new ValidateException('助力对象与素材作者不一致');
        }

        $exists = Db::name('invite_record')
            ->where('user_id', $target)->where('help_user_id', $helper)->where('sucai_id', $sid)->find();
        if ($exists) {
            throw new ValidateException('您已助力过该素材');
        }

        $start = strtotime('today');
        $end   = strtotime('tomorrow');
        $dayLimit = MiniConfig::num('day_help_limit', 20);
        $todayHelped = Db::name('invite_record')->where('help_user_id', $helper)
            ->whereBetween('create_time', [$start, $end])->count();
        if ($todayHelped >= $dayLimit) {
            throw new ValidateException('今日助力次数已达上限');
        }

        Db::name('invite_record')->insert([
            'user_id'      => $target,
            'help_user_id' => $helper,
            'sucai_id'     => $sid,
            'tenant_id'    => $sucai['tenant_id'] ?: 1,
            'create_time'  => time(),
        ]);

        $helped   = Db::name('invite_record')->where('user_id', $target)->where('sucai_id', $sid)->count();
        $need     = (int) $sucai['invite_num'];
        $isUnlock = ($need > 0 && $helped >= $need) ? 1 : 0;

        // 助力提醒（订阅消息）：发给被助力者，失败不影响助力结果
        SubscribeMessageService::helpNotice($target, (string) $sucai['title'], (int) $helped, $need, $sid);

        // 原版按真假判断是否成功，返回标量 1
        return $this->ok(1, '助力成功');
    }

    /** 今日已助力次数（原版：data 直接是数字） */
    public function getUserDayHelpCount()
    {
        $uid   = (int) $this->request->userInfo;
        $start = strtotime('today');
        $end   = strtotime('tomorrow');

        return $this->ok(Db::name('invite_record')->where('help_user_id', $uid)
            ->whereBetween('create_time', [$start, $end])->count());
    }
}
