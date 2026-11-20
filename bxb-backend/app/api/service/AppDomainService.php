<?php

namespace app\api\service;

/**
 * 应用域名解析入口（Web / API 共用）
 *
 * 解析逻辑归属 T1 提供的应用上下文契约 app\admin\service\AppContext::byHost()，
 * 本项目不在 api 层重复实现一份域名查询：本类只做「空值归一 + 异常兜底」，
 * 供中间件、AppService、web/controller/Base 统一调用。
 *
 * 约定：
 *  - Host 未登记、登记为 api 类型、应用停用或解析异常 → 返回 0（不回落默认应用）
 *  - 域名规范化、通配 *.foo.com、site/api 区分均由 AppContext 负责
 */
class AppDomainService
{
    const CONTEXT_CLASS = '\\app\\admin\\service\\AppContext';

    /**
     * Host → app_id（0 表示无站点应用上下文）
     */
    public static function resolveByHost(string $host): int
    {
        $host = trim($host);
        if ($host === '' || !class_exists(self::CONTEXT_CLASS) || !method_exists(self::CONTEXT_CLASS, 'byHost')) {
            return 0;
        }

        try {
            $appId = self::CONTEXT_CLASS::byHost($host);
        } catch (\Throwable $e) {
            // 域名表未就绪等异常：按「未登记」处理，避免整站 500
            return 0;
        }

        return $appId === null ? 0 : (int) $appId;
    }
}
