<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 会员额度解锁
 * 契约：/VipUnlock/getTotalUnlock  /VipUnlock/getTodayUnlock
 *       /VipUnlock/getVipUnlock    /VipUnlock/add
 */
class VipUnlock extends Common
{
    public function add()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);

        $sucai = Db::name('sucai')->where('sucai_id', $sid)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }
        if ((int) $sucai['is_vip_unlock_open'] !== 1) {
            throw new ValidateException('该素材不支持会员额度解锁');
        }

        $user = UserModel::find($uid);
        if (!$user || !$user->isVipValid()) {
            throw new ValidateException('请先开通会员');
        }

        $exists = Db::name('vip_unlock')->where('user_id', $uid)->where('sucai_id', $sid)->count();
        if ($exists > 0) {
            return $this->ok(1, '已解锁');
        }

        $freeTimes = (int) Db::name('vip')->where('vip_id', $user->vip_id)->value('free_times');
        $start     = strtotime('today');
        $end       = strtotime('tomorrow');
        $todayUsed = Db::name('vip_unlock')->where('user_id', $uid)
            ->whereBetween('create_time', [$start, $end])->count();

        if ($freeTimes <= 0) {
            throw new ValidateException('当前会员等级无免费解锁额度');
        }
        if ($todayUsed >= $freeTimes) {
            throw new ValidateException('今日免费解锁次数已用完');
        }

        Db::name('vip_unlock')->insert([
            'user_id'     => $uid,
            'sucai_id'    => $sid,
            'tenant_id'   => $sucai['tenant_id'] ?: 1,
            'create_time' => time(),
        ]);

        return $this->ok(1, '解锁成功');
    }

    /** 累计解锁数（原版：data 直接是数字） */
    public function getTotalUnlock()
    {
        $uid = (int) $this->request->userInfo;

        return $this->ok(Db::name('vip_unlock')->where('user_id', $uid)->count());
    }

    /** 今日已解锁数（原版：data 直接是数字） */
    public function getTodayUnlock()
    {
        $uid = (int) $this->request->userInfo;

        return $this->ok(Db::name('vip_unlock')->where('user_id', $uid)
            ->whereBetween('create_time', [strtotime('today'), strtotime('tomorrow')])->count());
    }

    /** 是否已用会员额度解锁过（原版按真假判断，必须是标量） */
    public function getVipUnlock()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);

        $is = Db::name('vip_unlock')->where('user_id', $uid)->where('sucai_id', $sid)->count() > 0;

        return $this->ok($is ? 1 : 0);
    }
}
