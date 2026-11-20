<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 素材订单（后台）
 */
class SucaiOrder extends AdminCrud
{
    protected $table = 'sucai_order';
    protected $pk = 'sucai_order_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,u.headimg,s.sucai_content,s.sucai_images';
    protected $searchFields = ['pay_status', 'pay_type', 'user_id', 'sucai_id'];
    protected $likeFields = ['sucai_order_no'];
    protected $relationLike = [
        'nickname'      => 'u.nickname',
        'sucai_content' => 's.sucai_content',
    ];
    protected $defaultOrder = 't.sucai_order_id desc';
    protected $fieldMap = [
        'sucai_price'        => 'price',
        'sucai_order_status' => 'pay_status',
        'paytime'            => 'pay_time',
        'createtime'         => 'create_time',
    ];
    protected $exportTitles = [
        'sucai_order_no'     => '订单号',
        'nickname'           => '用户',
        'sucai_content'      => '素材',
        'sucai_price'        => '金额',
        'sucai_order_status' => '支付状态',
        'paytime'            => '支付时间',
        'createtime'         => '下单时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('sucai_order')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    protected function indexData(): array
    {
        $res = parent::indexData();
        $res['sql_field_data'] = ['user_ids' => $this->userOptions()];

        return $res;
    }

    /** 订单详情（弹窗） */
    public function find()
    {
        $id = (string) $this->request->param('sucai_order_id', '');
        if ($id === '') {
            throw new \think\exception\ValidateException('缺少 sucai_order_id');
        }

        $row = $this->baseQuery()->where('t.sucai_order_id', $id)->find();
        if (!$row) {
            return json(['status' => 400, 'msg' => '数据不存在']);
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $this->toViewKeys([$row])[0]]);
    }

    /** 素材明细列表（同列表，保留独立入口） */
    public function findList()
    {
        return json($this->indexData());
    }

    public function getFieldList()
    {
        return json(['status' => 200, 'msg' => 'ok', 'data' => ['user_ids' => $this->userOptions()]]);
    }

    private function userOptions(): array
    {
        $rows = Db::name('user')->where('app_id', AppContext::id())->field('user_id as val,nickname as `key`')->order('user_id desc')->limit(500)->select()->toArray();

        return $rows;
    }
}
