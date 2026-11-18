<?php

namespace app\web\controller;

use think\facade\View;

/**
 * 会员套餐（路由：/web/vip）
 */
class Vip extends Base
{
    public function index()
    {
        $this->setTitle('会员套餐 - ' . $this->conf('site_title'), '开通会员，畅享全部素材');

        View::assign([
            'vipList' => json_encode($this->vipList(), JSON_UNESCAPED_UNICODE),
        ]);

        return view('index/vip');
    }
}
