<?php

namespace app\api\middleware;

use app\api\service\AppDomainService;

/**
 * Host → 应用上下文（仅解析，不做鉴权）
 *
 * 结果写入 $request->hostAppId：
 *  - >0：当前域名绑定的应用
 *  - 0：域名未登记，或登记为 api 类型（小程序/接口域名不参与站点解析）
 *
 * AppService 依赖该值完成「JWT/头标识 与 Host 一致性」校验，
 * Web 端 Base 依赖它确定当前站点所属应用。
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
