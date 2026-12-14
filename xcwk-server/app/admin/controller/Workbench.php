<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 统一运营工作台（阶段 2.1，只读聚合）
 *
 * 数据来源与范围：
 *   素材 cd_sucai    —— 按当前应用 app_id 过滤
 *   CMS 内容 cd_content —— 无 app_id 列，本期统一标「全局」
 *
 * 只读约束：本控制器不含任何写入动作，修改一律回原表单；
 * 不改 cd_content 表结构，不触发 CMS 静态化。
 */
class Workbench extends Admin
{
    /** 单个区块展示条数 */
    const BLOCK_LIMIT = 8;

    /** 跨源检索返回条数（LIKE + LIMIT，不建全文索引） */
    const SEARCH_LIMIT = 20;

    /** 三个区块：新建 / 最近编辑 / 待发布 */
    public function blocks()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $appId = AppContext::id();

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => [
                'app_id'   => $appId,
                'app_name' => AppContext::currentName(),
                'blocks'   => [
                    $this->blockCreated($appId),
                    $this->blockRecent($appId),
                    $this->blockPending($appId),
                ],
            ],
        ]);
    }

    /** 跨源检索：素材标题 + 内容标题，结果带来源徽标 */
    public function search()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $keyword = trim((string) $this->request->post('keyword', ''));
        if ($keyword === '') {
            return json([
                'status' => 200,
                'msg'    => 'ok',
                'data'   => ['keyword' => '', 'total' => 0, 'elapsed_ms' => 0, 'rows' => []],
            ]);
        }

        $appId = AppContext::id();
        $like  = '%' . $this->escapeLike($keyword) . '%';

        $start = microtime(true);

        $sucai = Db::name('sucai')
            ->where('app_id', $appId)
            ->where('title', 'like', $like)
            ->field('sucai_id,title,sucai_content,sucai_status,create_time,update_time')
            ->order('sucai_id desc')
            ->limit(self::SEARCH_LIMIT)
            ->select()->toArray();

        $content = $this->contentQuery()
            ->where('a.title', 'like', $like)
            ->field(self::CONTENT_FIELDS)
            ->order('a.content_id desc')
            ->limit(self::SEARCH_LIMIT)
            ->select()->toArray();

        $elapsed = round((microtime(true) - $start) * 1000, 2);

        $rows = [];
        foreach ($sucai as $row) {
            $rows[] = ['sort' => (int) $row['create_time']] + $this->sucaiRow($row);
        }
        foreach ($content as $row) {
            $rows[] = ['sort' => (int) $row['create_time']] + $this->contentRow($row);
        }

        usort($rows, function ($a, $b) {
            return $b['sort'] <=> $a['sort'];
        });
        $rows = array_slice($rows, 0, self::SEARCH_LIMIT);
        foreach ($rows as $i => $row) {
            unset($rows[$i]['sort']);
        }

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => [
                'keyword'    => $keyword,
                'total'      => count($rows),
                'elapsed_ms' => $elapsed,
                'rows'       => array_values($rows),
            ],
        ]);
    }

    // ---------------- 区块 ----------------

    /** 新建：素材 create_time + 内容 create_time */
    private function blockCreated(int $appId): array
    {
        $sucai = Db::name('sucai')
            ->where('app_id', $appId)
            ->field('sucai_id,title,sucai_content,sucai_status,create_time,update_time')
            ->order('create_time desc, sucai_id desc')
            ->limit(self::BLOCK_LIMIT)
            ->select()->toArray();

        $content = $this->contentQuery()
            ->field(self::CONTENT_FIELDS)
            ->order('a.create_time desc, a.content_id desc')
            ->limit(self::BLOCK_LIMIT)
            ->select()->toArray();

        $rows = [];
        foreach ($sucai as $row) {
            $rows[] = ['sort' => (int) $row['create_time']] + $this->sucaiRow($row);
        }
        foreach ($content as $row) {
            $rows[] = ['sort' => (int) $row['create_time']] + $this->contentRow($row);
        }

        return $this->packBlock(
            'created',
            '新建',
            '最近创建的素材（当前应用）与内容（全局）',
            $rows,
            Db::name('sucai')->where('app_id', $appId)->count(),
            Db::name('content')->count()
        );
    }

    /** 最近编辑：素材 update_time（为 0 回落 create_time）+ 内容 update_time（为 NULL 回落 create_time） */
    private function blockRecent(int $appId): array
    {
        $sucai = Db::name('sucai')
            ->where('app_id', $appId)
            ->field('sucai_id,title,sucai_content,sucai_status,create_time,update_time')
            ->orderRaw('(CASE WHEN update_time > 0 THEN update_time ELSE create_time END) DESC')
            ->limit(self::BLOCK_LIMIT)
            ->select()->toArray();

        $content = $this->contentQuery()
            ->field(self::CONTENT_FIELDS)
            ->orderRaw('(CASE WHEN IFNULL(a.update_time,0) > 0 THEN a.update_time ELSE a.create_time END) DESC')
            ->limit(self::BLOCK_LIMIT)
            ->select()->toArray();

        $rows = [];
        foreach ($sucai as $row) {
            $changed = (int) $row['update_time'] ?: (int) $row['create_time'];
            $rows[]  = ['sort' => $changed] + $this->sucaiRow($row);
        }
        foreach ($content as $row) {
            $changed = (int) $row['update_time'] ?: (int) $row['create_time'];
            $rows[]  = ['sort' => $changed] + $this->contentRow($row);
        }

        return $this->packBlock(
            'recent',
            '最近编辑',
            '按更新时间倒序：素材看 update_time，内容看 update_time',
            $rows,
            Db::name('sucai')->where('app_id', $appId)->count(),
            Db::name('content')->count()
        );
    }

    /** 待发布：素材已下架；内容已关闭或静态页待生成（与内容列表的发布状态口径一致） */
    private function blockPending(int $appId): array
    {
        $sucai = Db::name('sucai')
            ->where('app_id', $appId)
            ->where('sucai_status', 0)
            ->field('sucai_id,title,sucai_content,sucai_status,create_time,update_time')
            ->orderRaw('(CASE WHEN update_time > 0 THEN update_time ELSE create_time END) DESC')
            ->limit(self::BLOCK_LIMIT)
            ->select()->toArray();

        $content = $this->contentQuery()
            ->whereRaw($this->contentPendingWhere())
            ->field(self::CONTENT_FIELDS)
            ->orderRaw('(CASE WHEN IFNULL(a.update_time,0) > 0 THEN a.update_time ELSE a.create_time END) DESC')
            ->limit(self::BLOCK_LIMIT)
            ->select()->toArray();

        $rows = [];
        foreach ($sucai as $row) {
            $changed = (int) $row['update_time'] ?: (int) $row['create_time'];
            $rows[]  = ['sort' => $changed] + $this->sucaiRow($row);
        }
        foreach ($content as $row) {
            $changed = (int) $row['update_time'] ?: (int) $row['create_time'];
            $rows[]  = ['sort' => $changed] + $this->contentRow($row);
        }

        return $this->packBlock(
            'pending',
            '待发布',
            '素材已下架，内容已关闭或静态页待生成',
            $rows,
            Db::name('sucai')->where('app_id', $appId)->where('sucai_status', 0)->count(),
            $this->contentQuery()->whereRaw($this->contentPendingWhere())->count()
        );
    }

    /** 区块合并排序、截断、统计 */
    private function packBlock(string $key, string $title, string $desc, array $rows, int $sucaiTotal, int $contentTotal): array
    {
        usort($rows, function ($a, $b) {
            return $b['sort'] <=> $a['sort'];
        });

        $rows = array_slice($rows, 0, self::BLOCK_LIMIT);
        foreach ($rows as $i => $row) {
            unset($rows[$i]['sort']);
        }

        return [
            'key'           => $key,
            'title'         => $title,
            'desc'          => $desc,
            'total'         => $sucaiTotal + $contentTotal,
            'source_counts' => ['sucai' => $sucaiTotal, 'content' => $contentTotal],
            'rows'          => array_values($rows),
        ];
    }

    // ---------------- 行格式化 ----------------

    /** 内容查询公共字段：带上栏目的静态化状态，用于判定「待生成」 */
    const CONTENT_FIELDS = 'a.content_id,a.title,a.status,a.create_time,a.update_time,b.gen_status,b.gen_time';

    private function contentQuery()
    {
        return Db::name('content')->alias('a')
            ->leftJoin('catagory b', 'b.class_id = a.class_id');
    }

    /** 内容未发布口径：已关闭，或静态页未生成（生成状态/生成时间与内容列表一致） */
    private function contentPendingWhere(): string
    {
        return 'IFNULL(a.status, 0) = 0 OR NOT (IFNULL(b.gen_status, 0) = 1 AND IFNULL(b.gen_time, 0) > 0'
            . ' AND (CASE WHEN IFNULL(a.update_time, 0) > 0 THEN a.update_time ELSE a.create_time END) <= b.gen_time)';
    }

    private function sucaiRow(array $row): array
    {
        $changed = (int) $row['update_time'] ?: (int) $row['create_time'];
        $title   = trim((string) $row['title']);
        if ($title === '') {
            $title = mb_substr(trim(strip_tags((string) $row['sucai_content'])), 0, 30);
        }

        return [
            'source'       => 'sucai',
            'source_label' => '素材',
            'scope_label'  => '',
            'id'           => (int) $row['sucai_id'],
            'title'        => $title !== '' ? $title : '（无标题 #' . (int) $row['sucai_id'] . '）',
            'time'         => $changed,
            'time_text'    => $changed > 0 ? date('Y-m-d H:i', $changed) : '-',
            'status_text'  => (int) $row['sucai_status'] === 1 ? '已上架' : '已下架',
            'edit_url'     => (string) url('admin/Sucai/index'),
        ];
    }

    private function contentRow(array $row): array
    {
        $changed = (int) $row['update_time'] ?: (int) $row['create_time'];
        $title   = trim((string) $row['title']);

        return [
            'source'       => 'content',
            'source_label' => '内容',
            'scope_label'  => '全局',
            'id'           => (int) $row['content_id'],
            'title'        => $title !== '' ? $title : '（无标题 #' . (int) $row['content_id'] . '）',
            'time'         => $changed,
            'time_text'    => $changed > 0 ? date('Y-m-d H:i', $changed) : '-',
            'status_text'  => $this->contentStatusText($row),
            'edit_url'     => (string) url('admin/Cms.Content/update', ['content_id' => (int) $row['content_id']]),
        ];
    }

    private function contentStatusText(array $row): string
    {
        if ((int) $row['status'] !== 1) {
            return '已关闭';
        }

        $genStatus = (int) ($row['gen_status'] ?? 0);
        $genTime   = (int) ($row['gen_time'] ?? 0);
        $changed   = (int) $row['update_time'] ?: (int) $row['create_time'];

        return ($genStatus === 1 && $genTime > 0 && $changed <= $genTime) ? '已发布' : '静态页待生成';
    }

    /** LIKE 通配符转义，避免关键词里的 % _ 影响查询 */
    private function escapeLike(string $keyword): string
    {
        return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $keyword);
    }
}
