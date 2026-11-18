<?php

namespace app\api\service;

use think\facade\Db;
use utils\Jwt;

/**
 * 多应用上下文
 *
 * 解析顺序：
 *  1. 已鉴权中间件注入的 app_id
 *  2. 请求头 X-App-Code（或参数 app_code）
 *  3. Authorization token 内的 app_id
 *  4. 配置 my.default_app_code（默认 kb）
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
        $appId   = (int) ($request->appId ?? 0);
        $appCode = (string) ($request->appCode ?? '');
        if ($appId > 0) {
            return [$appId, $appCode !== '' ? $appCode : self::codeOf($appId)];
        }

        $code = trim((string) $request->header('X-App-Code', ''));
        if ($code === '') {
            $code = trim((string) $request->param('app_code', ''));
        }

        // 未显式指定应用时，尝试从已登录 token 中解析（公开接口兼容）
        if ($code === '') {
            $fromToken = self::appIdFromToken((string) $request->header('Authorization', ''));
            if ($fromToken > 0) {
                return [$fromToken, self::codeOf($fromToken)];
            }
        }

        if ($code !== '') {
            $row = self::findByCode($code);
            if ($row) {
                return [(int) $row['app_id'], (string) $row['app_code']];
            }
        }

        // 向后兼容：老请求/老 token 统一落到知识付费
        $defaultCode = (string) config('my.default_app_code', 'kb');
        $row = self::findByCode($defaultCode);
        if ($row) {
            return [(int) $row['app_id'], (string) $row['app_code']];
        }

        return [1, $defaultCode !== '' ? $defaultCode : 'kb'];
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
