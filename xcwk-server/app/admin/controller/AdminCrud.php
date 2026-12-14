<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 后台通用 CRUD 基类
 *
 * 设计要点：
 *  1. 原系统视图绑定的字段名（如 sucai_cat_name / createtime / vip_price）
 *     与新表字段（name / create_time / price）不同，这里用 $fieldMap 做双向映射，
 *     读取时把真实字段名改成视图字段名，写入时反解。
 *  2. 子类只需配置 table / pk / searchFields / fieldMap 即可获得
 *     index(GET 渲染页面 / POST 返回列表) / getUpdateInfo / detail /
 *     add / update / updateExt / delete / batupdate / dumpdata / getFieldList。
 *  3. 需要联表展示昵称、素材标题等字段时，设置 $alias + $listFields，
 *     并通过 $relationSearch / $relationLike 声明联表搜索字段。
 */
class AdminCrud extends Admin
{
    /** 表名（不带前缀） */
    protected $table = '';

    /** 主键 */
    protected $pk = 'id';

    /** 部分视图沿用的旧主键参数名（如 log 视图用 id，表为 log_id） */
    protected $pkAlias = '';

    /** 精确搜索字段（视图字段名） */
    protected $searchFields = [];

    /** 模糊搜索字段（视图字段名） */
    protected $likeFields = [];

    /** 默认排序（联表时请写带别名的完整字段，如 t.id desc） */
    protected $defaultOrder = '';

    /**
     * 视图字段 => 数据库真实字段
     * 例：['sucai_cat_name' => 'name', 'createtime' => 'create_time']
     */
    protected $fieldMap = [];

    /** 主表别名（联表时必填，如 t） */
    protected $alias = '';

    /** 列表查询字段（联表时形如 t.*,u.nickname） */
    protected $listFields = '';

    /** 关联表精确搜索：视图字段 => 带别名真实字段 */
    protected $relationSearch = [];

    /** 关联表模糊搜索：视图字段 => 带别名真实字段 */
    protected $relationLike = [];

    /** 导出表头：视图字段 => 中文标题（顺序即导出行顺序） */
    protected $exportTitles = [];

    /**
     * 全局表白名单：跨应用共用的系统表，不做 app_id 注入
     * 业务表只需存在 app_id 列，默认自动隔离
     *
     * @var array
     */
    protected static $globalTables = [
        'admin_user',
        'role',
        'node',
        'sys_update',
        'tenant',
        'template',
        'custom_style',
        'file_cat',
        'upload_config',
        'log',
    ];

    // ---------------- 标准动作 ----------------

    public function index()
    {
        // 浏览器直接打开 => 渲染列表页；前端 axios POST => 返回 JSON
        if (!$this->request->isPost()) {
            return view('index');
        }

        return json($this->indexData());
    }

    /** 列表数据（子类可重写以追加关联数据） */
    protected function indexData(): array
    {
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(200, max(1, (int) $this->request->param('limit', 10)));

        $where = $this->buildWhere();

        $total = $this->baseQuery()->where($where)->count();
        $rows  = $this->baseQuery()->where($where)
            ->order($this->resolveOrder())
            ->page($page, $limit)
            ->select()->toArray();

        return [
            'status' => 200,
            'msg'    => 'ok',
            'data'   => [
                'data'  => $this->toViewKeys($rows),
                'total' => $total,
                'page'  => $page,
                'limit' => $limit,
            ],
        ];
    }

    /** 编辑信息 */
    public function getUpdateInfo()
    {
        $id = $this->paramId();
        if ($id === '') {
            throw new ValidateException('缺少 ' . $this->pk);
        }

        $row = $this->appScope(Db::name($this->table))->where($this->pk, $id)->find();
        if (!$row) {
            throw new ValidateException('数据不存在');
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $this->toViewKeys([$row])[0]]);
    }

    /** 详情（视图里常以 detail 命名，等同于 getUpdateInfo） */
    public function detail()
    {
        return $this->getUpdateInfo();
    }

    /** 详情（部分视图以 find 命名，等同于 detail） */
    public function find()
    {
        return $this->getUpdateInfo();
    }

    /** 表单下拉选项（子类重写以提供 role_ids / user_ids 等） */
    public function getFieldList()
    {
        return json(['status' => 200, 'msg' => 'ok', 'data' => $this->fieldOptions()]);
    }

    protected function fieldOptions(): array
    {
        return [];
    }

    public function add()
    {
        // 写操作必须 POST：此前 GET /Node/add.html 会直接插入一条空记录
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $data = $this->filterColumns($this->toRealKeys($this->postData()));
        unset($data[$this->pk]);

        if (!array_key_exists('create_time', $data) && $this->hasColumn('create_time')) {
            $data['create_time'] = time();
        }

        // 应用归属由服务端写入，不接受前端提交
        if ($this->isAppScoped()) {
            $data['app_id'] = $this->currentAppId();
        }

        $id = Db::name($this->table)->insertGetId($data);

        return json(['status' => 200, 'msg' => '添加成功', 'data' => [$this->pk => $id]]);
    }

    public function update()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $id = $this->paramId();
        if ($id === '') {
            throw new ValidateException('缺少 ' . $this->pk);
        }

        $data = $this->filterColumns($this->toRealKeys($this->postData()));
        unset($data[$this->pk]);

        if ($this->hasColumn('update_time')) {
            $data['update_time'] = time();
        }

        if (!$data) {
            throw new ValidateException('没有可更新字段');
        }

        $affected = $this->appScope(Db::name($this->table))->where($this->pk, $id)->update($data);
        if ($affected === 0 && !$this->appScope(Db::name($this->table))->where($this->pk, $id)->count()) {
            return $this->notFound();
        }

        return json(['status' => 200, 'msg' => '修改成功']);
    }

    public function delete()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $id = $this->paramId();
        if ($id === '') {
            throw new ValidateException('缺少 ' . $this->pk);
        }

        $affected = $this->appScope(Db::name($this->table))->whereIn($this->pk, explode(',', $id))->delete();
        if ($affected === 0) {
            return $this->notFound();
        }

        return json(['status' => 200, 'msg' => '删除成功']);
    }

    /** 单字段更新（视图里的开关/排序） */
    public function updateExt()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $id = $this->paramId();
        if ($id === '') {
            throw new ValidateException('缺少 ' . $this->pk);
        }

        $data = $this->filterColumns($this->toRealKeys($this->postData()));
        unset($data[$this->pk]);

        if (!$data) {
            throw new ValidateException('没有可更新字段');
        }

        $affected = $this->appScope(Db::name($this->table))->whereIn($this->pk, explode(',', $id))->update($data);
        if ($affected === 0 && !$this->appScope(Db::name($this->table))->whereIn($this->pk, explode(',', $id))->count()) {
            return $this->notFound();
        }

        return json(['status' => 200, 'msg' => '更新成功']);
    }

    /** 批量修改（勾选多条 + 同一批字段） */
    public function batupdate()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $ids  = $this->paramId();
        $data = $this->filterColumns($this->toRealKeys($this->postData()));
        unset($data[$this->pk]);

        if ($ids === '' || !$data) {
            throw new ValidateException('参数不完整');
        }

        $affected = $this->appScope(Db::name($this->table))->whereIn($this->pk, explode(',', $ids))->update($data);
        if ($affected === 0 && !$this->appScope(Db::name($this->table))->whereIn($this->pk, explode(',', $ids))->count()) {
            return $this->notFound();
        }

        return json(['status' => 200, 'msg' => '操作成功']);
    }

    /** 跨应用 / 不存在的主键统一 404，避免返回「成功」误导操作日志与前端 */
    protected function notFound(string $msg = '数据不存在或不属于当前应用')
    {
        return json(['status' => 404, 'msg' => $msg], 404);
    }

    /**
     * 导出（前端分页循环调用，直到 data 为空）
     * 返回：data=行数据、header=表头中文、percentage=进度、filename=文件名
     */
    public function dumpdata()
    {
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = max(1, (int) config('my.export_per_num', 50));
        $where = $this->buildWhere();

        $total = $this->baseQuery()->where($where)->count();
        $rows  = $this->baseQuery()->where($where)
            ->order($this->resolveOrder())
            ->page($page, $limit)
            ->select()->toArray();
        $rows  = $this->toViewKeys($rows);

        $titles = $this->exportTitles ?: array_combine(array_keys($rows[0] ?? []), array_keys($rows[0] ?? []));

        $header = [];
        foreach ($titles as $field => $title) {
            $header[] = $title;
        }

        // 行数据按表头顺序输出
        $list = [];
        foreach ($rows as $row) {
            $line = [];
            foreach (array_keys($titles) as $field) {
                $line[] = $row[$field] ?? '';
            }
            $list[] = $line;
        }

        return json([
            'status'     => 200,
            'msg'        => 'ok',
            'header'     => $header,
            'data'       => $list,
            'percentage' => $total > 0 ? min(100, (int) round($page * $limit / $total * 100)) : 100,
            'filename'   => $this->table . '_' . date('YmdHis') . '.xlsx',
        ]);
    }

    // ---------------- 内部 ----------------

    /** 取主键参数（兼容视图沿用的旧参数名） */
    protected function paramId(): string
    {
        $id = (string) $this->request->param($this->pk, '');
        if ($id === '' && $this->pkAlias !== '') {
            $id = (string) $this->request->param($this->pkAlias, '');
        }

        return $id;
    }

    /** 列表基础查询（子类可重写以追加 join） */
    protected function baseQuery()
    {
        $query = Db::name($this->table);

        if ($this->alias !== '') {
            $query->alias($this->alias);
            $query->field($this->listFields !== '' ? $this->listFields : $this->alias . '.*');
        } elseif ($this->listFields !== '') {
            $query->field($this->listFields);
        }

        return $this->appScope($query, $this->alias);
    }

    /**
     * 追加当前应用条件（共享契约，签名固定）
     * 白名单表或表无 app_id 列时原样返回
     *
     * @param mixed  $query 查询对象
     * @param string $alias 主表别名，如 't'
     * @return mixed
     */
    protected function appScope($query, string $alias = '')
    {
        if (!$this->isAppScoped()) {
            return $query;
        }

        $field = $alias !== '' ? $alias . '.app_id' : 'app_id';

        return $query->where($field, $this->currentAppId());
    }

    /** 当前应用ID（无上下文直接拒绝，fail closed） */
    protected function currentAppId(): int
    {
        $appId = AppContext::id();
        if ($appId <= 0) {
            throw new ValidateException('缺少应用上下文');
        }

        return $appId;
    }

    /** 当前表是否按应用隔离（白名单表 / 无 app_id 列 => false） */
    protected function isAppScoped(): bool
    {
        if ($this->table === '') {
            return false;
        }

        $table = preg_replace('/^cd_/', '', $this->table);
        if (in_array($table, static::$globalTables, true)) {
            return false;
        }

        return $this->hasColumn('app_id');
    }

    protected function postData(): array
    {
        $data = $this->request->post();
        foreach (['order', 'sort', 'page', 'limit', 's', '_pjax', 'keyword', 'dialogstate'] as $k) {
            unset($data[$k]);
        }
        // 应用归属由服务端决定，请求参数里的 app_id 一律不认
        unset($data['app_id']);
        // 数组字段（多选）转逗号分隔
        foreach ($data as $k => $v) {
            if (is_array($v)) {
                $data[$k] = implode(',', $v);
            }
        }
        return $data;
    }

    protected function buildWhere(): array
    {
        $where = [];

        foreach ($this->searchFields as $viewField) {
            $v = $this->request->param($viewField, null);
            if ($v === null || $v === '') {
                continue;
            }
            $where[] = [$this->qualify($this->mapField($viewField)), '=', $v];
        }

        foreach ($this->relationSearch as $viewField => $column) {
            $v = $this->request->param($viewField, null);
            if ($v === null || $v === '') {
                continue;
            }
            $where[] = [$column, '=', $v];
        }

        foreach ($this->likeFields as $viewField) {
            $v = $this->request->param($viewField, null);
            if ($v === null || $v === '') {
                continue;
            }
            $where[] = [$this->qualify($this->mapField($viewField)), 'like', '%' . $v . '%'];
        }

        foreach ($this->relationLike as $viewField => $column) {
            $v = $this->request->param($viewField, null);
            if ($v === null || $v === '') {
                continue;
            }
            $where[] = [$column, 'like', '%' . $v . '%'];
        }

        // 子类重写 baseQuery 不调用 parent 时，也保证应用条件生效
        if ($this->isAppScoped()) {
            $where[] = [$this->qualify('app_id'), '=', $this->currentAppId()];
        }

        return $where;
    }

    /** 联表时给主表字段补别名 */
    protected function qualify(string $field): string
    {
        if ($this->alias === '' || strpos($field, '.') !== false) {
            return $field;
        }

        return $this->alias . '.' . $field;
    }

    protected function mapField(string $viewField): string
    {
        return $this->fieldMap[$viewField] ?? $viewField;
    }

    protected function resolveOrder(): string
    {
        $order = (string) $this->request->param('order', '');
        $sort  = (string) $this->request->param('sort', '');

        if ($order !== '' && $order !== 'undefined' && $order !== 'null') {
            $dir   = in_array($sort, ['ascending', 'asc'], true) ? 'asc' : 'desc';
            $field = strpos($order, '.') !== false ? $order : $this->mapField($order);
            return $this->qualify($field) . ' ' . $dir;
        }

        return $this->defaultOrder !== '' ? $this->defaultOrder : $this->qualify($this->pk) . ' desc';
    }

    /** 数据库字段名 -> 视图字段名 */
    protected function toViewKeys(array $rows): array
    {
        if (!$this->fieldMap || !$rows) {
            return $rows;
        }

        foreach ($rows as &$row) {
            foreach ($this->fieldMap as $viewField => $realField) {
                if (array_key_exists($realField, $row)) {
                    $row[$viewField] = $row[$realField];
                    unset($row[$realField]);
                }
            }
        }
        unset($row);

        return $rows;
    }

    /** 视图字段名 -> 数据库字段名 */
    protected function toRealKeys(array $data): array
    {
        if (!$this->fieldMap) {
            return $data;
        }

        $out = [];
        foreach ($data as $k => $v) {
            $out[$this->fieldMap[$k] ?? $k] = $v;
        }

        return $out;
    }

    /** 过滤掉表中不存在的字段，避免表结构差异导致 SQL 报错 */
    protected function filterColumns(array $data): array
    {
        $columns = Db::name($this->table)->getTableFields();
        $out = [];
        foreach ($data as $k => $v) {
            if (in_array($k, $columns, true)) {
                $out[$k] = $v;
            }
        }

        return $out;
    }

    /** 表中是否存在某字段（缓存） */
    protected function hasColumn(string $column): bool
    {
        static $cache = [];
        $key = $this->table . '.' . $column;
        if (isset($cache[$key])) {
            return $cache[$key];
        }

        $columns = Db::name($this->table)->getTableFields();
        $cache[$key] = in_array($column, $columns, true);

        return $cache[$key];
    }
}
