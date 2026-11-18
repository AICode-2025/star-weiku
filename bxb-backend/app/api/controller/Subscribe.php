<?php

namespace app\api\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 关注关系
 * 契约：/Subscribe/findList  /Subscribe/subscribe  /Subscribe/cancel
 *       /Subscribe/getSubscribeIds  /Subscribe/isSubscribe
 * 说明：
 * - getSubscribeIds 原版是 e.split(",")，必须返回逗号字符串
 * - isSubscribe 原版按真假判断，必须返回标量
 */
class Subscribe extends Common
{
    public function findList()
    {
        $uid   = (int) $this->request->userInfo;
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 10)));

        $userIds = Db::name('subscribe')->where('subscribe_user_id', $uid)
            ->order('subscribe_id desc')->column('user_id');

        if (!$userIds) {
            return $this->ok(['data' => [], 'total' => 0]);
        }

        $list = Db::name('user')->whereIn('user_id', $userIds)
            ->field('user_id,nickname,headimg,user_sign,is_author,is_spread')
            ->page($page, $limit)->select()->toArray();

        return $this->ok([
            'data'  => $list,
            'total' => count($userIds),
        ]);
    }

    public function subscribe()
    {
        $uid    = (int) $this->request->userInfo;
        $target = (int) $this->request->param('subscribe_user_id', 0);
        if ($target <= 0) {
            throw new ValidateException('缺少 subscribe_user_id');
        }
        if ($target === $uid) {
            throw new ValidateException('不能关注自己');
        }

        $exists = Db::name('subscribe')->where('user_id', $target)->where('subscribe_user_id', $uid)->find();
        if (!$exists) {
            Db::name('subscribe')->insert([
                'user_id'           => $target,
                'subscribe_user_id' => $uid,
                'app_id'            => $this->appId,
                'create_time'       => time(),
            ]);
        }

        return $this->ok(1, '关注成功');
    }

    public function cancel()
    {
        $uid    = (int) $this->request->userInfo;
        $target = (int) $this->request->param('subscribe_user_id', 0);

        Db::name('subscribe')->where('user_id', $target)->where('subscribe_user_id', $uid)->delete();

        return $this->ok(1, '已取消关注');
    }

    /** 我关注的用户 ID 列表（逗号字符串，原版 .split(",")） */
    public function getSubscribeIds()
    {
        $uid = (int) $this->request->userInfo;
        $ids = Db::name('subscribe')->where('subscribe_user_id', $uid)->column('user_id');

        return $this->ok($ids ? implode(',', array_map('intval', $ids)) : '');
    }

    public function isSubscribe()
    {
        $uid    = (int) $this->request->userInfo;
        $target = (int) $this->request->param('subscribe_user_id', 0);

        $is = Db::name('subscribe')->where('user_id', $target)->where('subscribe_user_id', $uid)->count() > 0;

        return $this->ok($is ? 1 : 0);
    }
}
