<?php

namespace app\admin\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 租户管理（后台）
 */
class Tenant extends AdminCrud
{
    protected $table = 'tenant';
    protected $pk = 'tenant_id';
    protected $searchFields = ['is_del'];
    protected $likeFields = ['tenant_username', 'tenant_realname', 'tenant_mobilephone', 'tenant_domain'];
    protected $defaultOrder = 'tenant_id desc';
    protected $exportTitles = [
        'tenant_id'          => '编号',
        'tenant_username'    => '登录名',
        'tenant_realname'    => '实名',
        'tenant_mobilephone' => '手机号',
        'tenant_domain'      => '绑定域名',
        'createtime'         => '创建时间',
    ];

    /** 详情 */
    public function find()
    {
        return $this->getUpdateInfo();
    }

    /** 重置密码 */
    public function resetPwd()
    {
        $id  = (int) $this->request->param('tenant_id', 0);
        $pwd = (string) $this->request->param('password', '');
        if ($id <= 0 || $pwd === '') {
            throw new ValidateException('参数不完整');
        }

        Db::name('tenant')->where('tenant_id', $id)
            ->update(['tenant_password' => md5($pwd . config('my.password_secrect'))]);

        return json(['status' => 200, 'msg' => '密码已重置']);
    }

    /** 回收站（软删除） */
    public function softDel()
    {
        $id = (string) $this->request->param('tenant_id', '');
        if ($id === '') {
            throw new ValidateException('缺少 tenant_id');
        }

        Db::name('tenant')->whereIn('tenant_id', explode(',', $id))->update(['is_del' => 1]);

        return json(['status' => 200, 'msg' => '已移入回收站']);
    }

    /** 恢复 */
    public function restore()
    {
        $id = (string) $this->request->param('tenant_id', '');
        if ($id === '') {
            throw new ValidateException('缺少 tenant_id');
        }

        Db::name('tenant')->whereIn('tenant_id', explode(',', $id))->update(['is_del' => 0]);

        return json(['status' => 200, 'msg' => '恢复成功']);
    }

    /** 各租户访问量统计 */
    public function getTenantViewCount()
    {
        $limit = min(1000, max(1, (int) $this->request->param('limit', 100)));
        $start = (int) $this->request->param('startTime', 0);
        $end   = (int) $this->request->param('endTime', 0);

        $query = Db::name('view_log')->field('tenant_id,COUNT(*) as view_count')
            ->group('tenant_id');
        if ($start > 0 && $end > 0) {
            $query->whereBetween('create_time', [$start, $end]);
        }
        $rows = $query->limit($limit)->select()->toArray();

        $tenants = Db::name('tenant')->column('tenant_username', 'tenant_id');
        $list = [];
        foreach ($rows as $row) {
            $list[] = [
                'tenant_id'  => $row['tenant_id'],
                'view_count' => (int) $row['view_count'],
                'tenant'     => ['tenant_username' => $tenants[$row['tenant_id']] ?? ('租户' . $row['tenant_id'])],
            ];
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $list]);
    }

    /** 近 15 天访问趋势 */
    public function getViewLogCount()
    {
        $days = [];
        $data = [];
        for ($i = 14; $i >= 0; $i--) {
            $dayStart = strtotime(date('Y-m-d', strtotime("-{$i} day")));
            $dayEnd   = $dayStart + 86400;
            $days[]   = date('m-d', $dayStart);
            $data[]   = Db::name('view_log')->whereBetween('create_time', [$dayStart, $dayEnd])->count();
        }

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => ['day_count' => ['day' => $days, 'data' => $data]],
        ]);
    }
}
