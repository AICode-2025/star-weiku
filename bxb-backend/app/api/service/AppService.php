<?php

namespace app\api\service;

use think\facade\Db;
use utils\Jwt;

/**
 * 多应用上下文（API 侧）
 *
 * 解析顺序（前者优先）：
 *  1. 已鉴权中间件注入的 app_id（JWT）
 *  2. 请求头 X-App-Code（或参数 app_code）
 *  3. Authorization token 内的 app_id（未走鉴权中间件的公开接口）
 *  4. cd_app.is_default=1
 *
 * 一致性规则：
 *  - 只校验「JWT app_id」与「X-App-Code」是否指向同一应用，冲突返回 403
 *  - Host 不参与 API 应用判定、也不参与一致性校验：
 *    API 的应用由 token 与 X-App-Code 决定，kb / psy 可共用同一 API 域名；
 *    site 域名的严格解析只用于 Web 页面渲染（含 H5 支付回跳），见 web/controller/Base
 *  - 全部未命中时返回 [0, '']，不再静默落到知识付费
 *
 * 前端参数 tenant_id 不再作为隔离依据。
 */
class AppService
{
    /** app_code => 行缓存 */
    private static $cache = [];

    /**
     * @return array{0:int,1:string} [app_id, app_code]
     */
    public static function resolve($request): array
    {
        $appId = (int) ($request->appId ?? 0);
        $code  = trim((string) $request->header('X-App-Code', ''));
        if ($code === '') {
            $code = trim((string) $request->param('app_code', ''));
        }

        $codeRow    = $code !== '' ? self::findByCode($code) : null;
        $codeAppId  = $codeRow ? (int) $codeRow['app_id'] : 0;

        // 1. JWT 与 X-App-Code 互相校验（防 token 跨应用重放）
        if ($appId > 0 && $codeAppId > 0 && $appId !== $codeAppId) {
            throw new \think\exception\HttpException(403, '登录凭证与接口应用标识不一致');
        }

        // 2. JWT 注入的应用
        if ($appId > 0) {
            return [$appId, self::codeOf($appId)];
        }

        // 3. 请求头/参数指定应用
        if ($codeRow) {
            return [$codeAppId, (string) $codeRow['app_code']];
        }

        // 4. 已登录 token 内的应用
        $fromToken = self::appIdFromToken((string) $request->header('Authorization', ''));
        if ($fromToken > 0) {
            return [$fromToken, self::codeOf($fromToken)];
        }

        // 5. 数据库兜底应用（cd_app.is_default），不再写死 kb
        $row = self::defaultApp();
        if ($row) {
            return [(int) $row['app_id'], (string) $row['app_code']];
        }

        return [0, ''];
    }

    /** 默认应用：cd_app.is_default=1，不存在则返回 null（不回落 kb） */
    private static function defaultApp(): ?array
    {
        try {
            $row = Db::name('app')
                ->where('is_default', 1)
                ->where('status', 1)
                ->order('app_id asc')
                ->find();
        } catch (\Throwable $e) {
            return null;
        }
        return $row ?: null;
    }

    public static function findByCode(string $code): ?array
    {
        $code = trim($code);
        if ($code === '') {
            return null;
        }
        if (array_key_exists($code, self::$cache)) {
            return self::$cache[$code];
        }
        try {
            $row = Db::name('app')->where('app_code', $code)->where('status', 1)->find();
        } catch (\Throwable $e) {
            // 迁移脚本未执行时不能让接口挂掉，回落默认应用
            return null;
        }
        self::$cache[$code] = $row ?: null;
        return self::$cache[$code];
    }

    public static function codeOf(int $appId): string
    {
        if ($appId <= 0) {
            return '';
        }
        try {
            $code = Db::name('app')->where('app_id', $appId)->value('app_code');
        } catch (\Throwable $e) {
            return '';
        }
        return (string) ($code ?: '');
    }

    private static function appIdFromToken(string $token): int
    {
        if ($token === '' || count(explode('.', $token)) <> 3) {
            return 0;
        }
        try {
            $jwt = Jwt::getInstance();
            $jwt->setIss(config('my.jwt_iss'))
                ->setAud(config('my.jwt_aud'))
                ->setSecrect(config('my.jwt_secrect'))
                ->setToken($token);
            if (!$jwt->validate() || !$jwt->verify()) {
                return 0;
            }
            $decoded = $jwt->decode();
            if ($decoded->getClaim('exp') < time()) {
                return 0;
            }
            return $decoded->hasClaim('app_id') ? (int) $decoded->getClaim('app_id') : 0;
        } catch (\Throwable $e) {
            return 0;
        }
    }
}
