<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 社群管理（后台）
 */
class SocialGroup extends AdminCrud
{
    protected $table = 'social_group';
    protected $pk = 'social_group_id';
    protected $searchFields = ['social_group_status'];
    protected $likeFields = ['social_group_name'];
    protected $defaultOrder = 'social_group_id desc';
    protected $fieldMap = [
        'social_group_name'   => 'name',
        'social_group_qrcode' => 'qrcode',
        'social_group_status' => 'status',
        'createtime'          => 'create_time',
    ];
    protected $exportTitles = [
        'social_group_id'     => '编号',
        'social_group_name'   => '名称',
        'social_group_qrcode' => '二维码',
        'social_group_status' => '状态',
        'createtime'          => '创建时间',
    ];

    /** 社群描述（视图弹窗只读展示） */
    public function getDesc()
    {
        $id = (string) $this->request->param('social_group_id', '');
        if ($id === '') {
            throw new ValidateException('缺少 social_group_id');
        }

        $row = Db::name('social_group')->where('app_id', AppContext::id())->where('social_group_id', $id)->find();
        if (!$row) {
            throw new ValidateException('数据不存在');
        }

        $row['social_group_desc'] = $row['desc'] ?? '';

        return json(['status' => 200, 'msg' => 'ok', 'data' => $row]);
    }
}
