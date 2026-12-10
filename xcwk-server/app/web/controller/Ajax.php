<?php

namespace app\web\controller;

use think\facade\Db;

/**
 * Web 端视图内的异步数据接口（保持原版视图的字段结构）
 *
 * 路径约定：/web/ajax/{action}
 * 说明：api 层返回的是新结构（author/cat），原版视图绑定的是旧结构（user/sucaicat/sucaitype），
 *       故在 web 侧做一层适配，避免修改 api 层。
 */
class Ajax extends Base
{
    /**
     * 素材列表：page / limit / sucai_cat_id / sucai_type_id / keyword / is_top / user_id(suer_id) / order
     */
    public function sucaiList()
    {
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 12)));

        $filter = [
            'sucai_cat_id'  => (int) $this->request->param('sucai_cat_id', 0),
            'sucai_type_id' => (int) $this->request->param('sucai_type_id', 0),
            'keyword'       => (string) $this->request->param('keyword', ''),
            'order'         => (string) $this->request->param('order', 'new'),
            'user_id'       => (int) $this->request->param('user_id', 0) ?: (int) $this->request->param('suer_id', 0),
        ];

        if ($this->request->has('is_top')) {
            $filter['is_top'] = (int) $this->request->param('is_top');
        }

        [$list, $total] = $this->sucaiPage($filter, $page, $limit);

        return $this->jsonOk($this->pageData($list, $total, $page, $limit));
    }

    /**
     * 素材搜索（视图按 res.data.data 取数组）
     */
    public function search()
    {
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 16)));

        [$list] = $this->sucaiPage([
            'keyword'      => (string) $this->request->param('keyword', ''),
            'sucai_cat_id' => (int) $this->request->param('sucai_cat_id', 0),
            'order'        => 'new',
        ], $page, $limit);

        return $this->jsonOk($list);
    }

    /**
     * 专题内素材列表
     */
    public function topicSucaiList()
    {
        $topicId = (int) $this->request->param('sucai_topic_id', 0);
        $page    = max(1, (int) $this->request->param('page', 1));
        $limit   = min(50, max(1, (int) $this->request->param('limit', 12)));
        $order   = (string) $this->request->param('order', 'new');

        $list  = [];
        $total = 0;

        if ($topicId > 0) {
            $sucaiIds = $this->db('topic_sucai')->where('sucai_topic_id', $topicId)->column('sucai_id');
            if ($sucaiIds) {
                $query = $this->db('sucai')
                    ->whereIn('sucai_id', $sucaiIds)
                    ->where('sucai_status', 1)
                    ->where('tenant_id', $this->tenantId);

                $total = (clone $query)->count();
                $rows  = $query->order($this->sucaiOrder($order))
                    ->page($page, $limit)
                    ->select()
                    ->toArray();

                $list = $this->mapSucaiList($rows);
            }
        }

        return $this->jsonOk($this->pageData($list, $total, $page, $limit));
    }

    /**
     * 分类列表（首页下拉/分类块）
     */
    public function catList()
    {
        return $this->jsonOk($this->pageData($this->catListFlat(), count($this->catListFlat()), 1, 1000));
    }

    /**
     * 专题列表
     */
    public function topicList()
    {
        $rows = $this->db('sucai_topic')
            ->where('status', 1)
            ->where('tenant_id', $this->tenantId)
            ->order('sort asc, sucai_topic_id asc')
            ->limit(20)
            ->select()
            ->toArray();

        $counts = $this->db('topic_sucai')->group('sucai_topic_id')->column('count(*)', 'sucai_topic_id');

        $list = [];
        foreach ($rows as $row) {
            $list[] = [
                'sucai_topic_id'    => (int) $row['sucai_topic_id'],
                'sucai_topic_title' => $row['title'],
                'sucai_topic_desc'  => $row['description'] ?? '',
                'sucai_topic_cover' => $row['cover'] ?: '/static/pc/images/zhuanti.png',
                'sucai_count'       => (int) ($counts[$row['sucai_topic_id']] ?? 0),
            ];
        }

        return $this->jsonOk($this->pageData($list, count($list), 1, count($list) ?: 1));
    }

    /**
     * 轮播
     */
    public function swiperList()
    {
        $rows = $this->db('swiper')
            ->where('status', 1)
            ->where('tenant_id', $this->tenantId)
            ->order('sort asc, swiper_id asc')
            ->limit(10)
            ->select()
            ->toArray();

        $list = [];
        foreach ($rows as $row) {
            $list[] = [
                'swiper_id'    => (int) $row['swiper_id'],
                'swiper_image' => $row['image'],
                'swiper_url'   => $row['url'],
                'title'        => $row['title'],
            ];
        }

        return $this->jsonOk($this->pageData($list, count($list), 1, count($list) ?: 1));
    }

    /**
     * 解锁状态（素材详情页调用：/web/ajax/lockStatus）
     */
    public function lockStatus()
    {
        $sucaiId = (int) $this->request->param('sucai_id', 0);
        if ($sucaiId <= 0) {
            return $this->jsonFail('缺少 sucai_id');
        }

        $user = $this->currentUser();
        $uid  = $user['user_id'] ?? 0;

        if ($this->isUnlocked($sucaiId, $uid)) {
            return $this->jsonOk(['is_unlock' => 1]);
        }

        return $this->jsonFail('未解锁', 201, ['is_unlock' => 0]);
    }

    /**
     * 素材敏感信息（网盘链接/提取码、付费正文、付费文档地址）
     * 仅解锁后返回，未解锁一律返回空
     */
    public function detailSecret()
    {
        $sucaiId = (int) $this->request->param('sucai_id', 0);
        if ($sucaiId <= 0) {
            return $this->jsonFail('缺少 sucai_id');
        }

        $user = $this->currentUser();
        $uid  = $user['user_id'] ?? 0;

        if (!$this->isUnlocked($sucaiId, $uid)) {
            return $this->jsonFail('未解锁', 201, ['is_unlock' => 0]);
        }

        $row = $this->db('sucai')
            ->where('sucai_id', $sucaiId)
            ->field('sucai_pan,sucai_pan_code,sucai_doc,pay_content,free_content')
            ->find();

        if (!$row) {
            return $this->jsonFail('素材不存在');
        }

        $payContent = trim((string) ($row['pay_content'] ?? '')) !== ''
            ? (string) $row['pay_content']
            : (string) ($row['free_content'] ?? '');

        return $this->jsonOk([
            'is_unlock'      => 1,
            'sucai_pan'      => (string) ($row['sucai_pan'] ?? ''),
            'sucai_pan_code' => (string) ($row['sucai_pan_code'] ?? ''),
            'sucai_doc'      => (string) ($row['sucai_doc'] ?? ''),
            'pay_content'    => $payContent,
        ]);
    }

    /**
     * 浏览上报（页面埋点，失败不影响前端）
     */
    public function viewLog()
    {
        try {
            $user = $this->currentUser();

            Db::name('view_log')->insert([
                'user_id'     => $user['user_id'] ?? 0,
                'sucai_id'    => (int) $this->request->param('sucai_id', 0),
                'ip'          => $this->request->ip(),
                'app_id'      => $this->appId,
                'tenant_id'   => $this->tenantId,
                'create_time' => time(),
            ]);
        } catch (\Throwable $e) {
            // 静默失败
        }

        return $this->jsonOk([], '记录成功');
    }
}
