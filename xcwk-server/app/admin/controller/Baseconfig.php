<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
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

        $appId  = AppContext::id();
        $scoped = $this->appColumnReady();
        foreach ($post as $name => $val) {
            if (is_array($val)) {
                $val = implode(',', $val);
            }
            $query = Db::name('config')->where('name', $name);
            if ($scoped) {
                $query->where('app_id', $appId);
            }
            $exist = $query->find();
            if ($exist) {
                Db::name('config')->where('id', $exist['id'])->update(['data' => (string) $val]);
            } else {
                $row = ['name' => $name, 'data' => (string) $val, 'tenant_id' => 1];
                if ($scoped) {
                    $row['app_id'] = $appId;
                }
                Db::name('config')->insert($row);
            }
        }

        return json(['status' => 200, 'msg' => '保存成功']);
    }

    /** 读取全部配置 */
    public function getInfo()
    {
        $query = Db::name('config');
        if ($this->appColumnReady()) {
            $query->where('app_id', AppContext::id());
        }
        $data = $query->column('data', 'name');

        return json(['status' => 200, 'msg' => 'ok', 'data' => $data ?: new \stdClass()]);
    }

    /** cd_config 是否有 app_id 列（未执行 database/patch_app_id.sql 的库没有） */
    private function appColumnReady(): bool
    {
        static $ready = null;
        if ($ready === null) {
            $ready = in_array('app_id', Db::name('config')->getTableFields(), true);
        }

        return $ready;
    }
}
