<?php

namespace app\admin\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 后台管理员（cd_admin_user）
 *
 * 视图沿用旧字段：user=用户名、name=昵称；无 note / tenant_id 列（见 PENDING）。
 */
class Adminuser extends AdminCrud
{
    protected $table = 'admin_user';
    protected $pk = 'admin_user_id';
    protected $searchFields = ['status', 'role_id'];
    protected $likeFields = ['username', 'nickname'];
    protected $defaultOrder = 'admin_user_id asc';
    protected $fieldMap = [
        'user'       => 'username',
        'name'       => 'nickname',
        'createtime' => 'create_time',
    ];
    protected $exportTitles = [
        'admin_user_id' => '编号',
        'user'          => '用户名',
        'name'          => '昵称',
        'status'        => '状态',
        'createtime'    => '创建时间',
    ];

    protected function buildWhere(): array
    {
        $where = parent::buildWhere();

        // 视图搜索用的是 user / name
        foreach (['user' => 'username', 'name' => 'nickname'] as $viewField => $column) {
            $v = $this->request->param($viewField, null);
            if ($v !== null && $v !== '') {
                $where[] = [$column, 'like', '%' . $v . '%'];
            }
        }

        return $where;
    }

    public function add()
    {
        $data = $this->postData();
        $pwd  = (string) ($data['pwd'] ?? $data['password'] ?? '');
        unset($data['pwd'], $data['password'], $data['repassword'], $data[$this->pk]);

        $data = $this->toRealKeys($data);
        if ($pwd === '') {
            throw new ValidateException('密码不能为空');
        }
        $data['password'] = md5($pwd . config('my.password_secrect'));
        $data = $this->filterColumns($data);
        $data['create_time'] = time();

        if (empty($data['username'])) {
            throw new ValidateException('用户名不能为空');
        }
        if (Db::name('admin_user')->where('username', $data['username'])->find()) {
            throw new ValidateException('用户名已存在');
        }

        $id = Db::name('admin_user')->insertGetId($data);

        return json(['status' => 200, 'msg' => '添加成功', 'data' => ['admin_user_id' => $id]]);
    }

    public function update()
    {
        $id = $this->paramId();
        if ($id === '') {
            throw new ValidateException('缺少 admin_user_id');
        }

        $data = $this->postData();
        $pwd  = (string) ($data['pwd'] ?? $data['password'] ?? '');
        unset($data['pwd'], $data['password'], $data['repassword'], $data[$this->pk]);

        $data = $this->filterColumns($this->toRealKeys($data));
        if ($pwd !== '') {
            $data['password'] = md5($pwd . config('my.password_secrect'));
        }
        if (!$data) {
            throw new ValidateException('没有可更新字段');
        }

        Db::name('admin_user')->where($this->pk, $id)->update($data);

        return json(['status' => 200, 'msg' => '修改成功']);
    }

    /** 删除（超管不可删） */
    public function delete()
    {
        $ids = $this->paramId();
        if ($ids === '') {
            throw new ValidateException('请选择数据');
        }

        $list = explode(',', $ids);
        if (in_array('1', $list)) {
            throw new ValidateException('超级管理员不允许删除');
        }

        Db::name('admin_user')->whereIn($this->pk, $list)->delete();

        return json(['status' => 200, 'msg' => '删除成功']);
    }

    /** 重置密码 */
    public function resetPwd()
    {
        $id  = (int) ($this->paramId() ?: $this->request->param('admin_user_id', 0));
        $pwd = (string) $this->request->param('pwd', $this->request->param('password', ''));
        if ($id <= 0 || $pwd === '') {
            throw new ValidateException('参数不完整');
        }

        Db::name('admin_user')->where($this->pk, $id)
            ->update(['password' => md5($pwd . config('my.password_secrect'))]);

        return json(['status' => 200, 'msg' => '密码已重置']);
    }

    public function getFieldList()
    {
        $roles   = Db::name('role')->field('role_id as val,name as `key`')->select()->toArray();
        $tenants = Db::name('tenant')->field('tenant_id as val,tenant_username as `key`')->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => ['role_ids' => $roles, 'tenant_ids' => $tenants]]);
    }
}
