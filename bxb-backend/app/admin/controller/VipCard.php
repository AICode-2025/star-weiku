<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 会员卡密（后台）
 */
class VipCard extends AdminCrud
{
    protected $table = 'vip_card';
    protected $pk = 'vip_card_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,v.name as vip_name';
    protected $searchFields = ['vip_card_status', 'vip_id'];
    protected $likeFields = ['vip_card_no'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.vip_card_id desc';
    protected $fieldMap = [
        'vip_card_no'     => 'card_no',
        'vip_card_status' => 'status',
        'createtime'      => 'create_time',
    ];
    protected $exportTitles = [
        'vip_card_no'     => '卡密',
        'vip_name'        => '套餐',
        'days'            => '有效天数',
        'nickname'        => '使用人',
        'vip_card_status' => '状态',
        'active_time'     => '激活时间',
        'createtime'      => '创建时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('vip_card')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('vip v', 'v.vip_id = t.vip_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    public function getFieldList()
    {
        $vips = Db::name('vip')->where('app_id', AppContext::id())->field('vip_id as val,name as `key`')->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => ['vip_ids' => $vips]]);
    }

    /** 批量生成卡密 */
    public function batchAdd()
    {
        $vipId = (int) $this->request->param('vip_id', 0);
        $count = max(1, min(500, (int) $this->request->param('count', 10)));
        $days  = (int) $this->request->param('days', 0);

        if ($vipId <= 0) {
            throw new ValidateException('请选择会员套餐');
        }

        $appId = AppContext::id();
        if (!Db::name('vip')->where('app_id', $appId)->where('vip_id', $vipId)->find()) {
            throw new ValidateException('会员套餐不存在或不属于当前应用');
        }

        $insert = [];
        for ($i = 0; $i < $count; $i++) {
            $insert[] = [
                'app_id'      => $appId,
                'card_no'     => strtoupper(substr(md5(uniqid((string) mt_rand(), true)), 0, 16)),
                'vip_id'      => $vipId,
                'days'        => $days,
                'status'      => 0,
                'tenant_id'   => 1,
                'create_time' => time(),
            ];
        }

        Db::name('vip_card')->insertAll($insert);

        return json(['status' => 200, 'msg' => '已生成 ' . $count . ' 条卡密']);
    }
}
