<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 我的主题（小程序皮肤）
 */
class MyStyle extends AdminCrud
{
    protected $table = 'my_style';
    protected $pk = 'my_style_id';
    protected $searchFields = ['is_current_style'];
    protected $likeFields = ['my_style_name'];
    protected $defaultOrder = 'my_style_id desc';
    protected $exportTitles = [
        'my_style_id'      => '编号',
        'my_style_name'    => '主题名称',
        'is_current_style' => '当前使用',
        'createtime'       => '创建时间',
    ];

    /** 读取主题配置 */
    public function find()
    {
        $id = (string) $this->request->param('my_style_id', '');
        if ($id === '') {
            throw new ValidateException('缺少 my_style_id');
        }

        $row = Db::name('my_style')->where('app_id', AppContext::id())->where('my_style_id', $id)->find();
        if (!$row) {
            throw new ValidateException('数据不存在');
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $row]);
    }
}
