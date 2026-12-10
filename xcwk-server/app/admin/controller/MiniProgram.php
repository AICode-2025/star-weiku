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

    /** 页面 + 保存（后台视图 POST 到 index，节点权限只登记了 index） */
    public function index()
    {
        if (!$this->request->isPost()) {
            return view('index');
        }

        return $this->save();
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
            // 数组（如 author_write_type）原样保留，交给 writeConfig 存 JSON，
            // 否则回显给 el-checkbox-group 的会是逗号串，勾选态丢失
            $current[$k] = $v;
        }

        $this->writeConfig($current);

        return json(['status' => 200, 'msg' => '保存成功']);
    }

    private function readConfig(): array
    {
        $query = Db::name('miniprogram');
        if ($this->appColumnReady()) {
            $query->where('app_id', AppContext::id());
        }
        $rows = $query->select()->toArray();
        $data = [];
        foreach ($rows as $row) {
            $raw = (string) $row['data'];
            $val = json_decode($raw, true);
            if (is_array($val)) {
                $data[$row['name']] = $val;
            } elseif (is_string($val) && $raw !== '' && $raw[0] === '"') {
                // 兼容历史 JSON 落库（如 MiniUpload 存的 miniuploadkey），
                // 不还原会把引号一起回显到表单，再保存就变成层层转义
                $data[$row['name']] = $val;
            } else {
                // 历史行（如 seed 的 1 / 0.10）本身不是 JSON，按原文回显
                $data[$row['name']] = $raw;
            }
        }

        return $data;
    }

    private function writeConfig(array $data): void
    {
        $appId  = AppContext::id();
        $scoped = $this->appColumnReady();
        foreach ($data as $name => $val) {
            // 标量裸存，与历史数据及 /MiniProgram/getMiniprogramConfig 下发的 {name,data} 契约保持一致；
            // 只有数组（富文本外的多选）才 JSON 编码
            $stored = is_array($val) ? json_encode($val, JSON_UNESCAPED_UNICODE) : (string) $val;
            $query  = Db::name('miniprogram')->where('name', $name);
            if ($scoped) {
                $query->where('app_id', $appId);
            }
            $exist = $query->find();
            if ($exist) {
                Db::name('miniprogram')->where('id', $exist['id'])->update(['data' => $stored]);
            } else {
                $row = ['name' => $name, 'data' => $stored, 'tenant_id' => 1];
                if ($scoped) {
                    $row['app_id'] = $appId;
                }
                Db::name('miniprogram')->insert($row);
            }
        }
    }

    /** cd_miniprogram 是否有 app_id 列（未执行 database/patch_app_id.sql 的库没有） */
    private function appColumnReady(): bool
    {
        static $ready = null;
        if ($ready === null) {
            $ready = in_array('app_id', Db::name('miniprogram')->getTableFields(), true);
        }

        return $ready;
    }
}
