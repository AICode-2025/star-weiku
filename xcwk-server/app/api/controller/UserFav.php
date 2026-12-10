<?php

namespace app\api\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 收藏
 * 契约：/UserFav/findList  /UserFav/addFav  /UserFav/deleteFav  /UserFav/find
 * 说明：find / addFav / delFav 原版按真假判断，必须返回标量
 */
class UserFav extends Common
{
    /** 我的收藏（原版对 sucai_images 自行 JSON.parse，故保持原始字符串） */
    public function findList()
    {
        $uid   = (int) $this->request->userInfo;
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 10)));

        $total = Db::name('user_fav')->where('user_id', $uid)->count();
        if ($total === 0) {
            return $this->ok(['data' => [], 'total' => 0]);
        }

        $ids = Db::name('user_fav')->where('user_id', $uid)
            ->order('user_fav_id desc')
            ->page($page, $limit)
            ->column('sucai_id');

        if (!$ids) {
            return $this->ok(['data' => [], 'total' => $total]);
        }

        $list = Db::name('sucai')->whereIn('sucai_id', $ids)
            ->field('sucai_id,user_id,tenant_id,sucai_cat_id,sucai_type_id,title,sucai_images,sucai_video,'
                . 'sucai_audio,sucai_doc,sucai_price,sucai_virtual_price,sucai_score,vip_id,is_open_video,'
                . 'is_open_invite,invite_num,is_vip_unlock_open,view_count,share_count,trial_doc_page,create_time')
            ->select()->toArray();

        // 按收藏时间倒序
        $sorted = [];
        foreach ($ids as $sid) {
            foreach ($list as $item) {
                if ((int) $item['sucai_id'] === (int) $sid) {
                    $sorted[] = $item;
                    break;
                }
            }
        }

        return $this->ok([
            'data'  => $this->mapSucaiList($this->maskSucaiSecretList($sorted)),
            'total' => $total,
        ]);
    }

    public function addFav()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);
        if ($sid <= 0) {
            throw new ValidateException('缺少 sucai_id');
        }

        $exists = Db::name('user_fav')->where('user_id', $uid)->where('sucai_id', $sid)->find();
        if (!$exists) {
            Db::name('user_fav')->insert([
                'user_id'     => $uid,
                'sucai_id'    => $sid,
                'app_id'      => $this->appId,
                'create_time' => time(),
            ]);
        }

        return $this->ok(1, '收藏成功');
    }

    public function deleteFav()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);

        Db::name('user_fav')->where('user_id', $uid)->where('sucai_id', $sid)->delete();

        return $this->ok(1, '已取消收藏');
    }

    /** 是否已收藏（原版：res 为真表示已收藏） */
    public function find()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);

        $is = Db::name('user_fav')->where('user_id', $uid)->where('sucai_id', $sid)->count() > 0;

        return $this->ok($is ? 1 : 0);
    }
}
