<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 推广员申请
 * 契约：/SpreadApply/apply  /SpreadApply/findByUserId
 */
class SpreadApply extends Common
{
    public function apply()
    {
        $uid      = (int) $this->request->userInfo;
        $realname = trim((string) $this->request->param('realname', ''));
        $mobile   = trim((string) $this->request->param('mobilephone', ''));
        $wechat   = trim((string) $this->request->param('wechat', ''));

        if ($realname === '' || $mobile === '') {
            throw new ValidateException('请填写姓名和手机号');
        }

        $user = UserModel::find($uid);
        if ($user && (int) $user->is_spread === 1) {
            return $this->ajaxReturn(config('my.successCode'), '您已是推广员', ['is_spread' => 1]);
        }

        $pending = Db::name('spread_apply')->where('user_id', $uid)->where('status', 0)->count();
        if ($pending > 0) {
            throw new ValidateException('申请正在审核中，请勿重复提交');
        }

        Db::name('spread_apply')->insert([
            'user_id'     => $uid,
            'realname'    => $realname,
            'mobilephone' => $mobile,
            'wechat'      => $wechat,
            'status'      => 0,
            'tenant_id'   => (int) ($user->tenant_id ?? 1) ?: 1,
            'create_time' => time(),
        ]);

        return $this->ajaxReturn(config('my.successCode'), '申请已提交，等待审核');
    }

    /**
     * 我的推广申请（原版：res 直接就是申请对象，null 表示未申请）
     */
    public function findByUserId()
    {
        $uid   = (int) $this->request->userInfo;
        $apply = Db::name('spread_apply')->where('user_id', $uid)
            ->order('spread_apply_id desc')->find();

        if (!$apply) {
            return $this->ok(null);
        }
        $user = UserModel::find($uid);
        $apply['is_spread'] = $user ? (int) $user->is_spread : 0;
        $apply['apply']     = $apply;

        return $this->ok($apply);
    }
}
