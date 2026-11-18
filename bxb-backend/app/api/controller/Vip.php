<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use app\api\model\Vip as VipModel;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 会员接口
 * 契约：/Vip/getVipList  /Vip/find  /Vip/getNextVip  /Vip/exchangeByCard
 *       /Vip/getVipCardInfo
 * 输出字段按原版：vip_name / vip_level / validity_day / vip_price
 */
class Vip extends Common
{
    /** 会员套餐列表 */
    public function getVipList()
    {
        $appId = $this->appId;

        $list = Db::name('vip')
            ->where('app_id', $appId)
            ->where('status', 1)
            ->order('level asc')
            ->select()
            ->toArray();

        return $this->ok(['data' => $this->mapVipList($list)]);
    }

    /** 会员详情（原版：res 直接就是套餐对象） */
    public function find()
    {
        $vipId = (int) $this->request->param('vip_id', 0);
        if ($vipId <= 0) {
            throw new ValidateException('缺少 vip_id');
        }
        $vip = Db::name('vip')->where('vip_id', $vipId)->find();
        if (!$vip) {
            throw new ValidateException('会员套餐不存在');
        }

        $data = $this->mapVip($vip);
        $data['vip'] = $data;

        return $this->ok($data);
    }

    /**
     * 下一等级（原版判 res.code==200，并读 nextVip / currentVip）
     */
    public function getNextVip()
    {
        $vipId    = (int) $this->request->param('vip_id', 0);
        $appId    = $this->appId;

        $current = $vipId > 0 ? Db::name('vip')->where('vip_id', $vipId)->find() : null;
        $next    = VipModel::nextLevel($vipId, $appId);

        $nextData    = $next ? $this->mapVip($next->toArray()) : null;
        $currentData = $current ? $this->mapVip($current) : null;

        return $this->ok([
            'code'       => 200,
            'nextVip'    => $nextData,
            'currentVip' => $currentData,
            'vip'        => $nextData,
        ]);
    }

    /** 卡密兑换（原版读 res.code） */
    public function exchangeByCard()
    {
        $uid    = (int) $this->request->userInfo;
        $cardNo = trim((string) $this->request->param('vip_card_no', ''));
        if ($cardNo === '') {
            throw new ValidateException('请输入卡密');
        }

        $card = Db::name('vip_card')->where('card_no', $cardNo)->find();
        if (!$card) {
            throw new ValidateException('卡密不存在');
        }
        if ((int) $card['status'] === 1) {
            throw new ValidateException('卡密已被使用');
        }

        $vip = Db::name('vip')->where('vip_id', $card['vip_id'])->find();
        if (!$vip) {
            throw new ValidateException('卡密对应的会员套餐不存在');
        }

        $days = (int) $card['days'] ?: (int) $vip['days'];

        Db::transaction(function () use ($card, $uid, $vip, $days) {
            Db::name('vip_card')->where('vip_card_id', $card['vip_card_id'])->update([
                'status'      => 1,
                'user_id'     => $uid,
                'active_time' => time(),
            ]);

            $user = UserModel::find($uid);
            $base = $user->expiretime > time() ? $user->expiretime : time();
            $user->vip_id      = $vip['vip_id'];
            $user->expiretime  = $base + $days * 86400;
            $user->update_time = time();
            $user->save();
        });

        $token = $this->setToken($uid);

        return json([
            'status' => (int) config('my.successCode'),
            'msg'    => '兑换成功',
            'token'  => $token,
            'data'   => [
                'code'       => 200,
                'vip_id'     => (int) $vip['vip_id'],
                'vip_name'   => (string) $vip['name'],
                'days'       => $days,
                'expiretime' => (int) Db::name('user')->where('user_id', $uid)->value('expiretime'),
                'token'      => $token,
            ],
        ]);
    }

    /** 查询卡密信息（原版读 vip_level） */
    public function getVipCardInfo()
    {
        $cardNo = trim((string) $this->request->param('vip_card_no', ''));
        if ($cardNo === '') {
            throw new ValidateException('请输入卡密');
        }

        $card = Db::name('vip_card')->where('card_no', $cardNo)->find();
        if (!$card) {
            throw new ValidateException('卡密不存在');
        }

        $vip = Db::name('vip')->where('vip_id', $card['vip_id'])->find();

        return $this->ok([
            'code'       => 200,
            'card_no'    => (string) $card['card_no'],
            'used'       => (int) $card['status'] === 1 ? 1 : 0,
            'vip_id'     => (int) $card['vip_id'],
            'vip_name'   => $vip ? (string) $vip['name'] : '',
            'vip_level'  => $vip ? (int) $vip['level'] : 0,
            'days'       => (int) $card['days'] ?: ($vip ? (int) $vip['days'] : 0),
            'validity_day' => (int) $card['days'] ?: ($vip ? (int) $vip['days'] : 0),
        ]);
    }
}
