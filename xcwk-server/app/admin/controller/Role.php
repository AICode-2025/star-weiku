<?php

namespace app\admin\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 角色管理（后台）
 *
 * cd_role 无 description 列，描述仅作展示占位；权限落在 cd_access.purviewval。
 */
class Role extends AdminCrud
{
    protected $table = 'role';
    protected $pk = 'role_id';
    protected $searchFields = ['status'];
    protected $likeFields = ['name'];
    protected $defaultOrder = 'role_id asc';
    protected $exportTitles = [
        'role_id' => '编号',
        'name'    => '角色名称',
        'status'  => '状态',
    ];

    /** 新增角色 + 菜单权限 */
    public function add()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $data   = $this->postData();
        $access = $this->request->param('access/a', []);

        unset($data[$this->pk]);
        $data = $this->filterColumns($data);
        $data['create_time'] = time();

        if (empty($data['name'])) {
            throw new ValidateException('角色名称不能为空');
        }

        $roleId = Db::name('role')->insertGetId($data);
        $this->saveAccess((int) $roleId, $access);

        return json(['status' => 200, 'msg' => '添加成功', 'data' => ['role_id' => $roleId]]);
    }

    /** 修改角色 + 菜单权限 */
    public function update()
    {
        if (!$this->request->isPost()) {
            return json(['status' => 405, 'msg' => '请使用 POST 提交'], 405);
        }

        $id = $this->paramId();
        if ($id === '') {
            throw new ValidateException('缺少 role_id');
        }

        $data   = $this->filterColumns($this->postData());
        $access = $this->request->param('access/a', []);

        unset($data[$this->pk], $data['access']);
        if ($data) {
            Db::name('role')->where($this->pk, $id)->update($data);
        }

        if ($this->request->has('access')) {
            $this->saveAccess((int) $id, $access);
        }

        return json(['status' => 200, 'msg' => '修改成功']);
    }

    /** 删除角色（超级管理员角色不可删） */
    public function delete()
    {
        $ids = $this->paramId();
        if ($ids === '') {
            throw new ValidateException('请选择数据');
        }

        $list = explode(',', $ids);
        if (in_array('1', $list)) {
            throw new ValidateException('超级管理员角色不允许删除');
        }

        Db::name('role')->whereIn($this->pk, $list)->delete();
        Db::name('access')->whereIn('role_id', $list)->delete();

        return json(['status' => 200, 'msg' => '删除成功']);
    }

    /** 角色详情（含权限） */
    public function find()
    {
        $id = $this->paramId();
        if ($id === '') {
            throw new ValidateException('缺少 role_id');
        }

        $row = Db::name('role')->where($this->pk, $id)->find();
        if (!$row) {
            throw new ValidateException('数据不存在');
        }

        $row['access'] = Db::name('access')->where('role_id', $id)->column('purviewval');

        return json(['status' => 200, 'msg' => 'ok', 'data' => $row]);
    }

    private function saveAccess(int $roleId, array $access): void
    {
        Db::name('access')->where('role_id', $roleId)->delete();

        $insert = [];
        foreach (array_unique(array_filter(array_map('strval', $access))) as $val) {
            $insert[] = ['role_id' => $roleId, 'purviewval' => $val];
        }

        if ($insert) {
            Db::name('access')->insertAll($insert);
        }

        Db::name('role')->where('role_id', $roleId)->update(['access' => implode(',', array_column($insert, 'purviewval'))]);
    }
}
