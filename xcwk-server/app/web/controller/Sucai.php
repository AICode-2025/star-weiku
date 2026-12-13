<?php

namespace app\web\controller;

use app\api\service\AccessService;
use think\facade\Db;

/**
 * 前台素材：列表 + 详情
 * 对应老版 app\web\controller\Sucai + view\index\cat_list.html / sucai_detail.html
 */
class Sucai extends Base
{
    /** 允许的排序方式 */
    private const ORDER_MAP = [
        'new'  => ['sucai_id' => 'desc'],
        'hot'  => ['view_count' => 'desc', 'sucai_id' => 'desc'],
        'down' => ['download_count' => 'desc', 'sucai_id' => 'desc'],
    ];

    /**
     * 素材列表
     * 支持：分类、类型、关键词、排序、分页
     */
    public function index()
    {
        $catId   = (int) $this->request->param('cat_id', 0);
        $typeId  = (int) $this->request->param('type_id', 0);
        $keyword = trim((string) $this->request->param('keyword', ''));
        $order   = (string) $this->request->param('order', 'new');

        $query = $this->sucaiBaseQuery();

        if ($catId > 0) {
            $query->where('sucai_cat_id', $catId);
        }
        if ($typeId > 0) {
            $query->where('sucai_type_id', $typeId);
        }
        if ($keyword !== '') {
            $query->where('title', 'like', '%' . $keyword . '%');
        }

        $sort = self::ORDER_MAP[$order] ?? self::ORDER_MAP['new'];

        $pager = $query->order($sort)->paginate([
            'list_rows' => 12,
            'query'     => $this->request->get(),
        ]);

        $items = array_map([$this, 'formatSucai'], $pager->items());

        // 分页链接前缀：保留当前筛选条件
        $filters = array_filter([
            'cat_id'  => $catId ?: null,
            'type_id' => $typeId ?: null,
            'keyword' => $keyword !== '' ? $keyword : null,
            'order'   => $order !== 'new' ? $order : null,
        ], function ($v) {
            return $v !== null && $v !== '';
        });
        $queryString = http_build_query($filters);
        $pageBase    = '/web/sucai' . ($queryString !== '' ? '?' . $queryString . '&' : '?');

        return $this->render('sucai/index', [
            'items'     => $items,
            'total'     => $pager->total(),
            'current'   => $pager->currentPage(),
            'last'      => $pager->lastPage(),
            'cat_id'    => $catId,
            'type_id'   => $typeId,
            'keyword'   => $keyword,
            'order'     => $order,
            'page_base' => $pageBase,
            'cats'      => $this->catOptions(),
            'types'     => $this->typeOptions(),
        ]);
    }

    /**
     * 素材详情
     * 付费内容由服务端裁剪，未解锁只下发免费部分
     */
    public function detail($id = 0)
    {
        $id = (int) $id;

        $sucai = Db::name('sucai')
            ->where('sucai_id', $id)
            ->where('tenant_id', $this->tenantId)
            ->where('sucai_status', 1)
            ->find();

        if (!$sucai) {
            return response(
                $this->render('common/404', ['message' => '素材不存在或已下架']),
                404
            );
        }

        $author = Db::name('user')
            ->field('user_id,nickname,headimg,user_sign,is_author')
            ->where('user_id', $sucai['user_id'])
            ->find() ?: [];

        // 作者可能已被删除，补默认值避免模板取键告警
        $author = array_merge([
            'user_id'   => 0,
            'nickname'  => '平台作者',
            'headimg'   => '',
            'user_sign' => '',
            'is_author' => 0,
        ], $author);

        $catName = $sucai['sucai_cat_id'] > 0
            ? Db::name('sucai_cat')->where('sucai_cat_id', $sucai['sucai_cat_id'])->value('name')
            : '';

        $typeName = Db::name('sucai_type')
            ->where('sucai_type_id', $sucai['sucai_type_id'])
            ->value('sucai_type_name');

        // 游客视角判定权益；登录态在 B1.6 接入后改为传真实 uid
        $access = AccessService::check(0, $sucai);

        $images = $this->toImageList($sucai['sucai_images'] ?? '');

        return $this->render('sucai/detail', [
            'detail'    => $sucai,
            'author'    => $author,
            'cat_name'  => $catName ?: '未分类',
            'type_name' => $typeName ?: '',
            'access'    => $access,
            'images'    => $images,
            'price'     => number_format((float) $sucai['sucai_price'], 2, '.', ''),
            'score'     => number_format((float) $sucai['sucai_score'], 2, '.', ''),
            'create_text' => !empty($sucai['create_time']) ? date('Y-m-d', (int) $sucai['create_time']) : '',
        ]);
    }

    /** 分类下拉（只取一级，够筛选用） */
    private function catOptions(): array
    {
        return Db::name('sucai_cat')
            ->where('tenant_id', $this->tenantId)
            ->where('status', 1)
            ->where('pid', 0)
            ->order('sort', 'asc')
            ->field('sucai_cat_id,name')
            ->select()
            ->toArray();
    }

    /** 类型下拉 */
    private function typeOptions(): array
    {
        return Db::name('sucai_type')
            ->field('sucai_type_id,sucai_type_name')
            ->order('sucai_type_id', 'asc')
            ->select()
            ->toArray();
    }
}
