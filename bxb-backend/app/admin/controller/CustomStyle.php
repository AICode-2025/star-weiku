<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 自定义样式（页面级配置页）
 *
 * 该页面的表单实际读写 MyStyle，本身只需渲染视图 + 提供列表数据。
 */
class CustomStyle extends AdminCrud
{
    protected $table = 'custom_style';
    protected $pk = 'custom_style_id';
    protected $likeFields = ['name'];
    protected $defaultOrder = 'custom_style_id desc';

    public function index()
    {
        if (!$this->request->isPost()) {
            // 视图里的 {$my_style_id} 用于回填当前样式
            $styleId = Db::name('my_style')->where('app_id', AppContext::id())->where('is_current_style', 1)->value('my_style_id') ?: 0;
            return view('index', ['my_style_id' => $styleId]);
        }

        return json($this->indexData());
    }
}
