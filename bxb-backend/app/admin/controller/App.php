<?php
/**
 * 应用上下文入口（B1）
 *   App/index   当前账号可切换的应用列表
 *   App/switch  切换当前应用并清空页面残留
 * 应用的新建 / 域名 / 开关 / 授权管理由 B4 在本控制器继续扩展。
 */

namespace app\admin\controller;

use app\admin\service\AppContext;

class App extends Admin
{
    /** 可切换应用列表 */
    public function index()
    {
        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => [
                'current_app_id' => AppContext::id(),
                'current_name'   => AppContext::currentName(),
                'is_super'       => AppContext::isSuper(),
                'apps'           => AppContext::allowedApps(),
            ],
        ]);
    }

    /** 顶部下拉切换：校验授权 → 写会话 → 前端整页重载回首页 */
    public function switch()
    {
        $appId = (int) $this->request->post('app_id', 0);
        if ($appId <= 0) {
            return json(['status' => 400, 'msg' => '缺少应用ID']);
        }

        if (!AppContext::setCurrent($appId)) {
            $this->deny403('无权切换到该应用');
        }

        return json([
            'status' => 200,
            'msg'    => '切换成功',
            'data'   => [
                'app_id'      => AppContext::id(),
                'success_url' => (string) url('admin/Index/index'),
            ],
        ]);
    }
}
