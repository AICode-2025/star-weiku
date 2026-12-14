<?php

namespace app\admin\controller;

use think\exception\ValidateException;
use think\facade\Db;

/**
 * 菜单节点（后台）
 *
 * cd_node: id,title,val,pid,sortid,status,is_menu,icon,feature_key
 */
class Node extends AdminCrud
{
    protected $table = 'node';
    protected $pk = 'id';
    protected $searchFields = ['status', 'is_menu', 'pid'];
    protected $likeFields = ['title', 'val'];
    protected $defaultOrder = 'sortid asc, id asc';
    protected $exportTitles = [
        'id'      => '编号',
        'title'   => '标题',
        'val'     => '路径',
        'pid'     => '父级',
        'sortid'  => '排序',
        'status'  => '状态',
        'is_menu' => '菜单',
    ];

    /**
     * 表单渲染：列表页 iframe 以 GET 打开 /Node/add、/Node/update
     * 父类守卫只接受 POST 写入；渲染表单不落库，故 GET 在此放行，写操作仍回调父类
     */
    public function add()
    {
        if (!$this->request->isPost()) {
            return view('add', ['info' => []]);
        }

        return parent::add();
    }

    public function update()
    {
        if (!$this->request->isPost()) {
            $id = (string) $this->request->param('id', '');
            if ($id === '') {
                throw new ValidateException('缺少 id');
            }

            $info = Db::name('node')->where('id', $id)->find();
            if (!$info) {
                throw new ValidateException('数据不存在');
            }

            return view('update', ['info' => $info]);
        }

        return parent::update();
    }

    /** 保存前校验功能模块键：只接受 config/feature.php 登记的键，空串表示通用 */
    protected function postData(): array
    {
        $data = parent::postData();

        if (array_key_exists('feature_key', $data)) {
            $key = trim((string) $data['feature_key']);
            if ($key !== '' && !in_array($key, $this->featureKeys(), true)) {
                throw new ValidateException('功能模块键不合法：' . $key . '（可选值见 app/admin/config/feature.php）');
            }
            $data['feature_key'] = $key;
        }

        if (array_key_exists('val', $data)) {
            $data['val'] = $this->uniqueVal(trim((string) $data['val']));
        }

        return $data;
    }

    /**
     * val 唯一校验（排除自身 id）
     *
     * val 是授权树的键：Base::buildRoleTree 输出 access=val，role/update.js 用 node-key="access"，
     * cd_access.purviewval 也存 val；重复会导致角色页勾选串组，故新增/修改时直接拒绝。
     * 容器允许 '#<模块>' 形式占位（不对应路由），但同样要求唯一。
     */
    protected function uniqueVal(string $val): string
    {
        $query = Db::name($this->table)->where('val', $val);

        $id = (string) $this->request->param($this->pk, '');
        if ($id === '' && $this->pkAlias !== '') {
            $id = (string) $this->request->param($this->pkAlias, '');
        }
        if ($id !== '') {
            $exclude = array_values(array_filter(array_map('intval', explode(',', $id))));
            if ($exclude) {
                $query->where($this->pk, 'not in', $exclude);
            }
        }

        if ($query->count() > 0) {
            throw new ValidateException('节点值（授权键）已存在，重复会导致角色授权串组：' . $val);
        }

        return $val;
    }

    /** config/feature.php 登记的全部合法模块键 */
    protected function featureKeys(): array
    {
        $keys = array_values(array_unique(array_values((array) config('feature'))));
        sort($keys);

        return $keys;
    }
}
