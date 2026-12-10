<?php

namespace app\api\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 素材专题
 * 契约：/SucaiTopic/findList  /SucaiTopic/find  /SucaiTopic/findTopicSucaiList
 * 输出字段按原版：sucai_topic_title / sucai_topic_price / sucai_topic_score / sucai_topic_cover
 */
class SucaiTopic extends Common
{
    public function findList()
    {
        $appId    = $this->appId;
        $page     = max(1, (int) $this->request->param('page', 1));
        $limit    = min(50, max(1, (int) $this->request->param('limit', 10)));

        $where = [['status', '=', 1], ['app_id', '=', $appId]];
        $total = Db::name('sucai_topic')->where($where)->count();
        $list  = Db::name('sucai_topic')->where($where)
            ->order('sort desc, sucai_topic_id desc')
            ->page($page, $limit)->select()->toArray();

        foreach ($list as &$item) {
            $item                = $this->mapTopic($item);
            $item['sucai_count'] = Db::name('topic_sucai')
                ->where('sucai_topic_id', $item['sucai_topic_id'])->count();
        }
        unset($item);

        return $this->ok([
            'data'  => $list,
            'total' => $total,
            'page'  => $page,
            'limit' => $limit,
        ]);
    }

    /** 专题详情（原版：res 直接当专题用） */
    public function find()
    {
        $id = (int) $this->request->param('sucai_topic_id', 0);
        if ($id <= 0) {
            throw new ValidateException('缺少 sucai_topic_id');
        }

        $topic = Db::name('sucai_topic')->where('sucai_topic_id', $id)->find();
        if (!$topic) {
            throw new ValidateException('专题不存在');
        }

        $uid    = $this->optionalUid();
        $isPaid = $uid > 0 && Db::name('topic_order')
            ->where('user_id', $uid)->where('sucai_topic_id', $id)
            ->where('pay_status', 1)->count() > 0;

        $item                     = $this->mapTopic($topic);
        $item['is_paid']          = $isPaid ? 1 : 0;
        $item['sucai_count']      = Db::name('topic_sucai')->where('sucai_topic_id', $id)->count();
        $item['topicorder_count'] = $item['sucai_count'];
        $item['topic']            = $item;

        return $this->ok($item);
    }

    public function findTopicSucaiList()
    {
        $id    = (int) $this->request->param('sucai_topic_id', 0);
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 10)));

        if ($id <= 0) {
            throw new ValidateException('缺少 sucai_topic_id');
        }

        $sucaiIds = Db::name('topic_sucai')->where('sucai_topic_id', $id)->column('sucai_id');
        if (!$sucaiIds) {
            return $this->ok(['data' => [], 'total' => 0]);
        }

        $where = [['sucai_id', 'in', $sucaiIds], ['sucai_status', '=', 1]];
        $total = Db::name('sucai')->where($where)->count();
        $list  = Db::name('sucai')->where($where)
            ->field('sucai_id,user_id,tenant_id,sucai_cat_id,sucai_type_id,title,sucai_images,sucai_video,'
                . 'sucai_audio,sucai_doc,sucai_price,sucai_virtual_price,sucai_score,vip_id,is_open_video,'
                . 'is_open_invite,invite_num,is_vip_unlock_open,view_count,share_count,trial_doc_page,create_time')
            ->order('sucai_id desc')->page($page, $limit)->select()->toArray();

        return $this->ok([
            'data'  => $this->mapSucaiList($this->maskSucaiSecretList($list), true),
            'total' => $total,
        ]);
    }
}
