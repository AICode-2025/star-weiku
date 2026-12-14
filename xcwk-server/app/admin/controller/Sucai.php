<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 素材管理（后台）
 */
class Sucai extends AdminCrud
{
    protected $table = 'sucai';
    protected $pk = 'sucai_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,u.headimg';
    protected $searchFields = ['sucai_type_id', 'sucai_status', 'is_top', 'vip_id', 'sucai_cat_id', 'is_vip_unlock_open'];
    protected $likeFields = ['sucai_content'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.sucai_id desc';
    protected $fieldMap = [
        'createtime' => 'create_time',
        'updatetime' => 'update_time',
    ];
    protected $exportTitles = [
        'sucai_id'      => '编号',
        'sucai_content' => '素材标题',
        'nickname'      => '发布者',
        'sucai_price'   => '价格',
        'sucai_status'  => '状态',
        'view_count'    => '浏览量',
        'create_time'   => '发布时间',
    ];

    /**
     * 列表页需要在脚本里读到详情页模板编号（1 普通 / 2 文档），
     * 未配置时按普通模板处理，避免模板输出空值导致脚本语法错误
     */
    public function index()
    {
        if (!$this->request->isPost()) {
            $tpl = json_decode((string) Db::name('miniprogram')->where('app_id', AppContext::id())->where('name', 'detail_template')->value('data'), true);

            return view('index', ['detail_template' => (int) $tpl ?: 1]);
        }

        return json($this->indexData());
    }

    protected function baseQuery()
    {
        $query = Db::name('sucai')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->field($this->listFields);

        // 旧版批量导入留下的占位行（title 为空、正文为「文档素材 #id」）不是业务内容，
        // 默认不进列表/导出；需要排查时传 include_placeholder=1
        if (!$this->request->param('include_placeholder', 0)) {
            $query->whereRaw("NOT (IFNULL(t.title, '') = '' AND IFNULL(t.sucai_content, '') LIKE '文档素材 #%')");
        }

        return $this->appScope($query, 't');
    }

    protected function indexData(): array
    {
        $res = parent::indexData();

        $catList = $this->catTree();
        $vipList = Db::name('vip')->where('app_id', AppContext::id())->field('vip_id,name as vip_name')->select()->toArray();

        $res['catList'] = $catList;
        $res['vipList'] = $vipList;
        $res['sql_field_data'] = [
            'sucai_type_ids'    => $this->optionPairs('sucai_type', 'sucai_type_id', 'sucai_type_name'),
            'sucai_cat_ids'     => $catList,
            'vip_ids'           => $this->optionPairs('vip', 'vip_id', 'name'),
            'social_group_ids'  => $this->optionPairs('social_group', 'social_group_id', 'name'),
            'user_ids'          => $this->optionPairs('user', 'user_id', 'nickname'),
            'sucai_score'       => (int) (Db::name('config')->where('app_id', AppContext::id())->where('name', 'sucai_score')->value('data') ?: 0),
        ];

        return $res;
    }

    /** 素材表单下拉 */
    public function getFieldList()
    {
        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => [
                'sucai_type_ids'   => $this->optionPairs('sucai_type', 'sucai_type_id', 'sucai_type_name'),
                'sucai_cat_ids'    => $this->catTree(),
                'vip_ids'          => $this->optionPairs('vip', 'vip_id', 'name'),
                'social_group_ids' => $this->optionPairs('social_group', 'social_group_id', 'name'),
                'user_ids'         => $this->optionPairs('user', 'user_id', 'nickname'),
                'sucai_score'      => (int) (Db::name('config')->where('app_id', AppContext::id())->where('name', 'sucai_score')->value('data') ?: 0),
            ],
        ]);
    }

    /** 一键上下架 */
    public function sucaiUp()
    {
        return $this->batchStatus(1);
    }

    public function sucaiDown()
    {
        return $this->batchStatus(0);
    }

    /** 批量设置激励视频 */
    public function batchUpdateVideo()
    {
        return $this->batchFields([
            'is_open_video', 'video_free_second', 'video_download',
            'audio_free_second', 'audio_download', 'bonus_score',
        ]);
    }

    /** 批量设置邀请助力 */
    public function batchUpdateInvite()
    {
        return $this->batchFields(['is_open_invite', 'invite_num']);
    }

    /** 批量设置浏览量 */
    public function batchViewCount()
    {
        $ids   = (string) $this->request->param('sucai_id', '');
        $count = (int) $this->request->param('view_count', 0);
        if ($ids === '') {
            return json(['status' => 400, 'msg' => '请选择数据']);
        }

        Db::name('sucai')->where('app_id', AppContext::id())->whereIn('sucai_id', explode(',', $ids))->update(['view_count' => $count]);

        return json(['status' => 200, 'msg' => '操作成功']);
    }

    /** 从文档库批量导入素材（生成待发布素材） */
    public function batchAddDoc()
    {
        $ids   = $this->request->param('doc_ids', $this->request->param('sucai_docs', ''));
        $ids   = is_array($ids) ? $ids : explode(',', (string) $ids);
        $catId = (int) $this->request->param('sucai_cat_id', 0);
        $type  = (int) $this->request->param('sucai_type_id', 0);
        $now   = time();

        $insert = [];
        foreach (array_values($ids) as $i => $doc) {
            // 后台表单上传给的是 [{url,name}]；旧调用可能传 id 或文件路径字符串
            $path = '';
            $name = '';
            if (is_array($doc)) {
                $path = trim((string) ($doc['url'] ?? $doc['path'] ?? ''));
                $name = trim((string) ($doc['name'] ?? ''));
            } elseif (is_scalar($doc)) {
                $path = trim((string) $doc);
            }
            if ($path === '' && $name === '') {
                continue;
            }

            // 标题取真实文件名（文档素材靠后缀名判图标），不再留空
            if ($name !== '') {
                $title = $name;
            } elseif (preg_match('/^\d+$/', $path)) {
                $title = '文档素材 #' . $path;
            } else {
                $title = basename((string) parse_url($path, PHP_URL_PATH));
            }
            if ($title === '') {
                $title = '文档导入素材 ' . ($i + 1);
            }

            $insert[] = [
                'app_id'        => AppContext::id(),
                'user_id'       => (int) session('admin.user_id'),
                'sucai_cat_id'  => $catId,
                'sucai_type_id' => $type > 0 ? $type : 4,
                'title'         => $title,
                // 正文带来源标记，避免再写入「文档素材 #id」这类无语义占位正文
                'sucai_content' => '[文档导入] ' . $title,
                'sucai_doc'     => $path,
                'sucai_status'  => 0,
                'create_time'   => $now,
                'update_time'   => $now,
            ];
        }

        if ($insert) {
            Db::name('sucai')->insertAll($insert);
        }

        return json(['status' => 200, 'msg' => '已添加 ' . count($insert) . ' 条素材']);
    }

    /** 复制素材 */
    public function copySucai()
    {
        $id = (int) $this->request->param('sucai_id', 0);
        $row = Db::name('sucai')->where('app_id', AppContext::id())->where('sucai_id', $id)->find();
        if (!$row) {
            return json(['status' => 400, 'msg' => '素材不存在']);
        }

        unset($row['sucai_id']);
        $row['sucai_content'] = ($row['sucai_content'] ?? '') . '-副本';
        $row['create_time']   = time();
        $newId = Db::name('sucai')->insertGetId($row);

        return json(['status' => 200, 'msg' => '复制成功', 'data' => ['sucai_id' => $newId]]);
    }

    /** 数据统计（卡片） */
    public function countData()
    {
        $appId = AppContext::id();

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => [
                'total'  => Db::name('sucai')->where('app_id', $appId)->count(),
                'online' => Db::name('sucai')->where('app_id', $appId)->where('sucai_status', 1)->count(),
                'today'  => Db::name('sucai')->where('app_id', $appId)->whereBetween('create_time', [strtotime('today'), strtotime('tomorrow')])->count(),
            ],
        ]);
    }

    /** 多选分类（int 列）只保留首个，避免 SQL 类型错误 */
    protected function postData(): array
    {
        $data = parent::postData();

        if (isset($data['sucai_cat_id'])) {
            $cat = explode(',', (string) $data['sucai_cat_id']);
            $data['sucai_cat_id'] = (int) reset($cat);
        }

        return $data;
    }

    private function batchStatus(int $status)
    {
        $ids = (string) $this->request->param('sucai_id', '');
        if ($ids === '') {
            return json(['status' => 400, 'msg' => '请选择数据']);
        }

        Db::name('sucai')->where('app_id', AppContext::id())->whereIn('sucai_id', explode(',', $ids))->update(['sucai_status' => $status]);

        return json(['status' => 200, 'msg' => '操作成功']);
    }

    /** 仅更新指定白名单字段 */
    private function batchFields(array $allow)
    {
        $ids  = (string) $this->request->param('sucai_id', '');
        $data = [];
        foreach ($allow as $field) {
            $v = $this->request->param($field, null);
            if ($v !== null && $v !== '') {
                $data[$field] = $v;
            }
        }

        if ($ids === '' || !$data) {
            return json(['status' => 400, 'msg' => '参数不完整']);
        }

        Db::name('sucai')->where('app_id', AppContext::id())->whereIn('sucai_id', explode(',', $ids))->update($data);

        return json(['status' => 200, 'msg' => '操作成功']);
    }

    /** val/key 选项 */
    private function optionPairs(string $table, string $idField, string $nameField): array
    {
        $rows = Db::name($table)->where('app_id', AppContext::id())->field('`' . $idField . '` as val,`' . $nameField . '` as `key`')->select()->toArray();

        return $rows;
    }

    /** 分类树（treeselect 组件格式） */
    private function catTree(int $pid = 0): array
    {
        $rows = Db::name('sucai_cat')->where('app_id', AppContext::id())->order('sort asc,sucai_cat_id asc')->select()->toArray();

        return $this->buildCatTree($rows, $pid);
    }

    private function buildCatTree(array $rows, int $pid): array
    {
        $tree = [];
        foreach ($rows as $row) {
            if ((int) $row['pid'] !== $pid) {
                continue;
            }
            $item = ['val' => (int) $row['sucai_cat_id'], 'key' => $row['name']];
            $children = $this->buildCatTree($rows, (int) $row['sucai_cat_id']);
            if ($children) {
                $item['children'] = $children;
            }
            $tree[] = $item;
        }

        return $tree;
    }
}
