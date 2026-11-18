<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 基础配置（站点设置）
 *
 * cd_config 为 name/data 键值表，data 存标量。
 */
class Baseconfig extends AdminCrud
{
    protected $table = 'config';
    protected $pk = 'id';
    protected $likeFields = ['name'];
    protected $defaultOrder = 'id asc';

    /** 页面 + 保存 */
    public function index()
    {
        if (!$this->request->isPost()) {
            return view('index');
        }

        $post = $this->request->post();
        foreach (['order', 'sort', 'page', 'limit', 's', '_pjax', 'keyword'] as $k) {
            unset($post[$k]);
        }

        if (!$post) {
            return json(['status' => 200, 'msg' => '没有需要保存的配置']);
        }

        foreach ($post as $name => $val) {
            if (is_array($val)) {
                $val = implode(',', $val);
            }
            $exist = Db::name('config')->where('name', $name)->find();
            if ($exist) {
                Db::name('config')->where('id', $exist['id'])->update(['data' => (string) $val]);
            } else {
                Db::name('config')->insert(['name' => $name, 'data' => (string) $val, 'tenant_id' => 1]);
            }
        }

        return json(['status' => 200, 'msg' => '保存成功']);
    }

    /** 读取全部配置 */
    public function getInfo()
    {
        $data = Db::name('config')->column('data', 'name');

        return json(['status' => 200, 'msg' => 'ok', 'data' => $data ?: new \stdClass()]);
    }
}
