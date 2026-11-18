<?php

namespace app\web\controller;

use think\facade\Db;
use think\facade\View;

/**
 * 个人中心 / 用户主页 / Web 端登录态
 */
class User extends Base
{
    /**
     * 个人中心（路由：/web/usercenter）
     */
    public function index()
    {
        $this->setTitle('个人中心 - ' . $this->conf('site_title'));

        return view('index/usercenter');
    }

    /**
     * 用户主页（路由：/web/userpage/:user_id）
     */
    public function userpage()
    {
        $userId = (int) $this->request->param('user_id', 0);
        $user   = $userId > 0 ? Db::name('user')->where('user_id', $userId)->find() : null;

        if (!$user) {
            return response($this->simplePage('用户不存在', $this->webPrefix . '/'), 200);
        }

        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(48, max(1, (int) $this->request->param('limit', 12)));

        [$list, $total] = $this->sucaiPage(['user_id' => $userId, 'order' => 'new'], $page, $limit);

        $nickname = $user['nickname'] ?: ('用户' . $userId);
        $this->setTitle($nickname . ' 的主页 - ' . $this->conf('site_title'), $user['user_sign'] ?: $nickname, $nickname);

        View::assign([
            'user'        => [
                'user_id'   => (int) $user['user_id'],
                'nickname'  => $nickname,
                'headimg'   => $user['headimg'] ?: $this->conf('default_headimg'),
                'user_sign' => (string) $user['user_sign'],
            ],
            'sucaiList'   => json_encode($list, JSON_UNESCAPED_UNICODE),
            'totalCount'  => $total,
        ]);

        return view('index/userpage');
    }

    /**
     * 当前登录态（视图内 JS 调用：/web/user/getUserinfoSession）
     */
    public function getUserinfoSession()
    {
        $user = $this->currentUser();
        if (!$user) {
            return json(['status' => 101, 'msg' => '未登录', 'data' => null, 'token' => '']);
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $user, 'token' => '']);
    }

    /**
     * Web 端账号登录（POST username / password）
     *
     * 说明：正式环境的 PC 端应走微信扫码登录（原版 /User/getLoginQrcode），
     * 该接口当前 api 层未实现，已记录到 docs/shared/PENDING.md。
     * 此处提供账号密码登录，保证站点在开发/内网环境可用。
     */
    public function login()
    {
        $username = trim((string) $this->request->param('username', ''));
        $password = (string) $this->request->param('password', '');

        if ($username === '' || $password === '') {
            return $this->jsonFail('请输入账号和密码');
        }

        $user = Db::name('user')
            ->where('username', $username)
            ->where('tenant_id', $this->tenantId)
            ->find();

        if (!$user) {
            return $this->jsonFail('账号或密码错误');
        }

        $stored = (string) $user['password'];
        $ok     = $stored !== '' && ($stored === md5($password) || $stored === $password);

        if (!$ok) {
            return $this->jsonFail('账号或密码错误');
        }

        if ((int) $user['status'] !== 1) {
            return $this->jsonFail('账号已被禁用', 102);
        }

        $userinfo = $this->formatUser($user);
        session('userinfo', $userinfo);

        return $this->jsonOk($userinfo, '登录成功');
    }

    /**
     * 退出登录（视图头部调用：/web/user/logout）
     */
    public function logout()
    {
        session('userinfo', null);

        return $this->jsonOk([], '已退出登录');
    }

    /** 极简提示页（200，便于路由验证） */
    protected function simplePage($msg, $home)
    {
        $title = htmlspecialchars($msg, ENT_QUOTES, 'UTF-8');

        return <<<HTML
<!doctype html><html lang="zh-cn"><head><meta charset="utf-8"><title>{$title}</title>
<style>body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#efefef;
font-family:"Microsoft Yahei",sans-serif;color:#666}.box{background:#fff;border-radius:8px;padding:48px 64px;text-align:center}
h1{font-size:20px;color:#333}a{display:inline-block;margin-top:16px;padding:8px 22px;border-radius:4px;background:#323a46;color:#fff;text-decoration:none}</style>
</head><body><div class="box"><h1>{$title}</h1><a href="{$home}">返回首页</a></div></body></html>
HTML;
    }
}
