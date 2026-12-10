<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 小程序基础配置（后台）
 *
 * cd_miniprogram 为 name/data 键值表，data 存 JSON。
 */
class MiniProgram extends AdminCrud
{
    protected $table = 'miniprogram';
    protected $pk = 'id';
    protected $likeFields = ['name'];
    protected $defaultOrder = 'id asc';

    /** 配置组名 */
    private const GROUP = 'miniprogram';

    /** 页面 */
    public function index()
    {
        if (!$this->request->isPost()) {
            return view('index');
        }

        return json($this->indexData());
    }

    /** 模板市场页面 */
    public function template()
    {
        return view('template');
    }

    /** 读取配置（键值合并为对象） */
    public function getInfo()
    {
        return json(['status' => 200, 'msg' => 'ok', 'data' => $this->readConfig()]);
    }

    /** 保存配置 */
    public function save()
    {
        $post = $this->request->post();
        unset($post['order'], $post['sort'], $post['page'], $post['limit']);

        $current = $this->readConfig();
        foreach ($post as $k => $v) {
            $current[$k] = is_array($v) ? implode(',', $v) : $v;
        }

        $this->writeConfig($current);

        return json(['status' => 200, 'msg' => '保存成功']);
    }

    private function readConfig(): array
    {
        $rows = Db::name('miniprogram')->where('app_id', AppContext::id())->select()->toArray();
        $data = [];
        foreach ($rows as $row) {
            $val = json_decode((string) $row['data'], true);
            $data[$row['name']] = is_array($val) ? $val : $row['data'];
        }

        return $data;
    }

    private function writeConfig(array $data): void
    {
        $appId = AppContext::id();
        foreach ($data as $name => $val) {
            $json  = json_encode($val, JSON_UNESCAPED_UNICODE);
            $exist = Db::name('miniprogram')->where('app_id', $appId)->where('name', $name)->find();
            if ($exist) {
                Db::name('miniprogram')->where('id', $exist['id'])->update(['data' => $json]);
            } else {
                Db::name('miniprogram')->insert(['app_id' => $appId, 'name' => $name, 'data' => $json, 'tenant_id' => 1]);
            }
        }
    }
}
