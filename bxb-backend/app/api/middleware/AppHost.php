<?php

namespace app\api\middleware;

use app\api\service\AppDomainService;

/**
 * Host → 应用上下文（仅 Web 站点使用）
 *
 * 结果写入 $request->hostAppId：
 *  - >0：当前域名绑定的应用
 *  - 0：域名未登记，或登记为 api 类型（接口域名不参与站点解析）
 *
 * API 侧不使用 Host 判定应用（由 JWT/X-App-Code 决定，kb/psy 可共用 API 域名），
 * 因此本中间件只在 app/web/middleware.php 注册。
 */
class AppHost
{
    public function handle($request, \Closure $next)
    {
        if (!isset($request->hostAppId)) {
            $request->hostAppId = AppDomainService::resolveByHost((string) $request->host());
        }

        return $next($request);
    }
}
