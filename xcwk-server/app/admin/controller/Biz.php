<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 后台业务数据接口（列表 / 详情 / 状态变更）
 * 说明：仅提供 JSON 数据能力，配套 layui 视图待补
 */
class Biz extends Admin
{
    /** 允许访问的表 → 业务名 */
    private $allow = [
        'user'           => '用户',
        'sucai'          => '素材',
        'sucai_cat'      => '分类',
        'sucai_order'    => '素材订单',
        'vip'            => '会员套餐',
        'vip_order'      => '会员订单',
        'topic_order'    => '专题订单',
        'withdraw_apply' => '提现申请',
        'rebate_record'  => '分润记录',
        'spread_apply'   => '推广员申请',
        'author_apply'   => '创作者申请',
        'score_record'   => '积分流水',
    ];

    /** 通用列表页（layui 视图，按 table 参数切换） */
    public function index()
    {
        $table = (string) $this->request->param('table', 'sucai');
        if (!isset($this->allow[$table])) {
            $table = 'sucai';
        }

        $this->view->assign('table', $table);
        $this->view->assign('tableTitle', $this->allow[$table]);

        return view('index');
    }

    /** 列表 */
    public function lists()
    {
        $table = (string) $this->request->param('table', '');
        $this->checkTable($table);

        $page    = max(1, (int) $this->request->param('page', 1));
        $limit   = min(100, max(1, (int) $this->request->param('limit', 20)));
        $keyword = trim((string) $this->request->param('keyword', ''));

        $query = Db::name($table)->where('app_id', AppContext::id());
        $this->applySearch($query, $table, $keyword);

        $total = $query->count();
        $list  = Db::name($table)->where('app_id', AppContext::id());
        $this->applySearch($list, $table, $keyword);
        $rows  = $list->page($page, $limit)->order($this->idField($table) . ' desc')->select()->toArray();

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => ['list' => $rows, 'total' => $total, 'page' => $page, 'limit' => $limit],
        ]);
    }

    /** 详情 */
    public function detail()
    {
        $table = (string) $this->request->param('table', '');
        $this->checkTable($table);

        $idField = $this->idField($table);
        $id      = (int) $this->request->param('id', 0);
        if ($id <= 0) {
            throw new ValidateException('缺少 id');
        }

        $row = Db::name($table)->where('app_id', AppContext::id())->where($idField, $id)->find();
        if (!$row) {
            throw new ValidateException('数据不存在');
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $row]);
    }

    /** 通用状态更新（如审核、上下架） */
    public function setStatus()
    {
        $table  = (string) $this->request->param('table', '');
        $field  = (string) $this->request->param('field', '');
        $value  = (int) $this->request->param('value', 0);
        $id     = (int) $this->request->param('id', 0);

        $this->checkTable($table);
        if ($id <= 0 || $field === '') {
            throw new ValidateException('参数不完整');
        }

        $allowFields = ['status', 'sucai_status', 'pay_status', 'is_suggest', 'is_top'];
        if (!in_array($field, $allowFields, true)) {
            throw new ValidateException('不允许修改该字段');
        }

        $idField = $this->idField($table);
        Db::name($table)->where('app_id', AppContext::id())->where($idField, $id)->update([$field => $value]);

        return json(['status' => 200, 'msg' => '更新成功']);
    }

    // ---------------- 内部 ----------------

    private function checkTable(string $table): void
    {
        if (!isset($this->allow[$table])) {
            throw new ValidateException('不支持的数据表');
        }
    }

    private function idField(string $table): string
    {
        $map = [
            'user'           => 'user_id',
            'sucai'          => 'sucai_id',
            'sucai_cat'      => 'sucai_cat_id',
            'sucai_order'    => 'sucai_order_id',
            'vip'            => 'vip_id',
            'vip_order'      => 'vip_order_id',
            'topic_order'    => 'topic_order_id',
            'withdraw_apply' => 'withdraw_apply_id',
            'rebate_record'  => 'rebate_record_id',
            'spread_apply'   => 'spread_apply_id',
            'author_apply'   => 'author_apply_id',
            'score_record'   => 'score_record_id',
        ];
        return $map[$table] ?? 'id';
    }

    private function applySearch($query, string $table, string $keyword): void
    {
        if ($keyword === '') {
            return;
        }
        switch ($table) {
            case 'user':
                $query->where('nickname|mobilephone', 'like', "%{$keyword}%");
                break;
            case 'sucai':
                $query->where('title', 'like', "%{$keyword}%");
                break;
            case 'sucai_order':
                $query->where('sucai_order_no', 'like', "%{$keyword}%");
                break;
            case 'vip_order':
                $query->where('vip_order_no', 'like', "%{$keyword}%");
                break;
            case 'withdraw_apply':
                $query->where('withdraw_apply_no', 'like', "%{$keyword}%");
                break;
        }
    }
}
