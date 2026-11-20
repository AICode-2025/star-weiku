<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;

/**
 * 前台用户管理（后台）
 * 注意：后台管理员是 admin_user 表（Adminuser 控制器），二者不同
 */
class User extends AdminCrud
{
    protected $table = 'user';
    protected $pk = 'user_id';
    protected $alias = 't';
    protected $listFields = 't.*,p.nickname as p_nickname,v.name as vip_name';
    protected $searchFields = ['vip_id', 'is_spread', 'is_author', 'is_author_verify', 'is_virtual_author', 'pid'];
    protected $likeFields = ['nickname', 'mobilephone', 'realname', 'openid', 'username'];
    protected $defaultOrder = 't.user_id desc';
    protected $fieldMap = [
        'createtime' => 'create_time',
        'updatetime' => 'update_time',
    ];
    protected $exportTitles = [
        'user_id'   => '编号',
        'nickname'  => '昵称',
        'openid'    => 'openid',
        'vip_name'  => '会员等级',
        'user_score' => '积分',
        'money'     => '余额',
        'create_time' => '注册时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('user')->alias('t')
            ->leftJoin('user p', 'p.user_id = t.pid')
            ->leftJoin('vip v', 'v.vip_id = t.vip_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    public function getFieldList()
    {
        $vips = Db::name('vip')->where('app_id', AppContext::id())->field('vip_id as val,name as `key`')->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => ['vip_ids' => $vips]]);
    }

    /** 重置前台用户密码 */
    public function resetPwd()
    {
        $id  = (int) $this->request->param('user_id', 0);
        $pwd = (string) $this->request->param('password', $this->request->param('pwd', ''));
        if ($id <= 0 || $pwd === '') {
            return json(['status' => 400, 'msg' => '参数不完整']);
        }

        Db::name('user')->where('app_id', AppContext::id())->where('user_id', $id)
            ->update(['password' => md5($pwd . config('my.password_secrect'))]);

        return json(['status' => 200, 'msg' => '密码已重置']);
    }
}
