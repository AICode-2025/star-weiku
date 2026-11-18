<?php

namespace app\api\controller;

use app\api\model\SucaiOrder as SucaiOrderModel;
use app\api\model\User as UserModel;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 积分兑换素材
 * 契约：/ScoreOrder/createScoreOrder  /ScoreOrder/findByUser
 */
class ScoreOrder extends Common
{
    public function createScoreOrder()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);

        $sucai = Db::name('sucai')->where('sucai_id', $sid)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }

        if (SucaiOrderModel::hasPaid($uid, $sid)) {
            return $this->ajaxReturn(config('my.successCode'), '已解锁', ['is_unlock' => 1]);
        }

        if (Db::name('score_order')->where('user_id', $uid)->where('sucai_id', $sid)->count() > 0) {
            return $this->ajaxReturn(config('my.successCode'), '已兑换', ['is_unlock' => 1]);
        }

        $score = (float) $sucai['sucai_score'];
        if ($score <= 0) {
            throw new ValidateException('该素材不支持积分兑换');
        }

        $user = UserModel::find($uid);
        if (!$user || (float) $user->user_score < $score) {
            throw new ValidateException('积分不足');
        }

        Db::transaction(function () use ($uid, $sid, $score, $sucai) {
            Db::name('score_order')->insert([
                'user_id'     => $uid,
                'sucai_id'    => $sid,
                'score'       => $score,
                'status'      => 1,
                'tenant_id'   => $sucai['tenant_id'] ?: 1,
                'create_time' => time(),
            ]);

            UserModel::addScore($uid, -$score, 5, '积分兑换素材：' . $sucai['title'], $sid);
        });

        return $this->ajaxReturn(config('my.successCode'), '兑换成功', ['is_unlock' => 1]);
    }

    /** 是否已用积分兑换过（原版判 res.code === 200） */
    public function findByUser()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);

        $order = Db::name('score_order')
            ->where('user_id', $uid)->where('sucai_id', $sid)->find();

        return $this->ok([
            'code'        => $order ? 200 : 201,
            'is_exchange' => $order ? 1 : 0,
            'order'       => $order ?: null,
        ]);
    }
}
