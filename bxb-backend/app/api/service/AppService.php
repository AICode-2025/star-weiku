<?php

namespace app\api\service;

use think\facade\Db;
use utils\Jwt;

/**
 * 多应用上下文
 *
 * 解析顺序（前者优先）：
 *  1. 已鉴权中间件注入的 app_id（JWT）
 *  2. 请求头 X-App-Code（或参数 app_code）
 *  3. Host（仅 cd_app_domain.usage_type='site' 参与）
 *  4. Authorization token 内的 app_id
 *  5. cd_app.is_default=1
 *
 * 一致性规则：
 *  - 1/2 已解析出应用，且 Host 解析出「不同」应用 → 403（防 token 跨域名重放）
 *  - Host 未登记或登记为 api 类型 → 跳过一致性校验（小程序请求不受影响）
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
        $appId      = (int) ($request->appId ?? 0);
        $hostAppId  = self::hostAppId($request);
        $code       = trim((string) $request->header('X-App-Code', ''));
        if ($code === '') {
            $code = trim((string) $request->param('app_code', ''));
        }

        // 1. JWT 注入的应用
        if ($appId > 0) {
            self::assertHostMatch($appId, $hostAppId, '登录凭证与当前域名所属应用不一致');
            return [$appId, self::codeOf($appId)];
        }

        // 2. 请求头/参数指定应用
        if ($code !== '') {
            $row = self::findByCode($code);
            if ($row) {
                self::assertHostMatch((int) $row['app_id'], $hostAppId, '接口应用标识与当前域名所属应用不一致');
                return [(int) $row['app_id'], (string) $row['app_code']];
            }
        }

        // 3. Host 解析出的应用
        if ($hostAppId > 0) {
            return [$hostAppId, self::codeOf($hostAppId)];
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

    /** 当前请求 Host 对应的应用（0 = 未登记 / api 类型 / 未解析） */
    private static function hostAppId($request): int
    {
        $appId = (int) ($request->hostAppId ?? 0);
        if ($appId > 0) {
            return $appId;
        }
        return AppDomainService::resolveByHost((string) $request->host());
    }

    /** JWT/头标识 与 Host 解析结果冲突时拒绝，避免 token 跨域名重放 */
    private static function assertHostMatch(int $appId, int $hostAppId, string $msg): void
    {
        if ($appId > 0 && $hostAppId > 0 && $appId !== $hostAppId) {
            // 走项目统一异常接管 → {"status":403,"msg":...}，与其它接口错误结构一致
            throw new \think\exception\HttpException(403, $msg);
        }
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
