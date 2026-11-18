<?php

namespace app\web\controller;

use think\facade\Db;
use think\facade\View;

/**
 * 专题首页 / 专题素材列表
 */
class SucaiTopic extends Base
{
    /**
     * 专题首页（路由：/web/topic_index）
     */
    public function topicIndex()
    {
        $this->setTitle('精选专题 - ' . $this->conf('site_title'));

        View::assign([
            'sucaiTopicList' => $this->topicList(),
        ]);

        return view('index/sucai_topic_index');
    }

    /**
     * 专题素材列表（路由：/web/sucai_topic?sucai_topic_id=&order=&page=&limit=）
     */
    public function index()
    {
        $topicId = (int) $this->request->param('sucai_topic_id', 0);
        $order   = (string) $this->request->param('order', 'new');
        $page    = max(1, (int) $this->request->param('page', 1));
        $limit   = min(48, max(1, (int) $this->request->param('limit', 12)));

        $topics = $this->topicList();

        $currentTopic = [];
        foreach ($topics as $topic) {
            if ((int) $topic['sucai_topic_id'] === $topicId) {
                $currentTopic = $topic;
                break;
            }
        }

        // 未指定专题时默认第一个
        if (!$currentTopic && $topicId === 0 && $topics) {
            $currentTopic = $topics[0];
            $topicId      = (int) $currentTopic['sucai_topic_id'];
        }

        $list  = [];
        $total = 0;

        if ($topicId > 0) {
            $sucaiIds = Db::name('topic_sucai')->where('sucai_topic_id', $topicId)->column('sucai_id');

            if ($sucaiIds) {
                $rows = Db::name('sucai')
                    ->whereIn('sucai_id', $sucaiIds)
                    ->where('sucai_status', 1)
                    ->where('tenant_id', $this->tenantId)
                    ->order($this->sucaiOrder($order))
                    ->page($page, $limit)
                    ->select()
                    ->toArray();

                $total = Db::name('sucai')
                    ->whereIn('sucai_id', $sucaiIds)
                    ->where('sucai_status', 1)
                    ->where('tenant_id', $this->tenantId)
                    ->count();

                $list = $this->mapSucaiList($rows);
            }
        }

        $catName = $currentTopic ? $currentTopic['sucai_topic_title'] : '全部专题';

        $this->setTitle($catName . ' - ' . $this->conf('site_title'), $this->conf('site_intro'), $catName);

        View::assign([
            'topicList'       => $topics,
            'currentTopic'    => $currentTopic ?: ['sucai_topic_desc' => '精选素材合集'],
            'currentCatName'  => $catName,
            'sucai_topic_id'  => $topicId,
            'orderList'       => $this->orderList(),
            'order'           => $order,
            'sucaiList'       => json_encode($list, JSON_UNESCAPED_UNICODE),
            'totalCount'      => (int) $total,
        ]);

        return view('index/topic_sucai_list');
    }

    /**
     * 专题列表（原版字段名）
     */
    protected function topicList()
    {
        $rows = Db::name('sucai_topic')
            ->where('status', 1)
            ->where('tenant_id', $this->tenantId)
            ->order('sort asc, sucai_topic_id asc')
            ->select()
            ->toArray();

        $counts = Db::name('topic_sucai')
            ->group('sucai_topic_id')
            ->column('count(*)', 'sucai_topic_id');

        $list = [];
        foreach ($rows as $row) {
            $list[] = [
                'sucai_topic_id'    => (int) $row['sucai_topic_id'],
                'sucai_topic_title' => $row['title'],
                'sucai_topic_desc'  => $row['description'] ?? '',
                'sucai_topic_cover' => $row['cover'] ?: '/static/pc/images/zhuanti.png',
                'sucai_topic_price' => $this->money($row['price']),
                'sucai_count'       => (int) ($counts[$row['sucai_topic_id']] ?? 0),
                'createtime'        => (int) $row['create_time'],
            ];
        }

        return $list;
    }
}
