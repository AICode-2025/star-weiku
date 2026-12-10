<?php

namespace app\api\middleware;

use utils\Jwt;

/**
 * 小程序 API 统一鉴权
 * 与前端契约一致：
 *  - token 放 header: Authorization
 *  - 过期返回 status=101，失效返回 102
 *  - 校验通过后注入 $request->userInfo = uid
 */
class JwtAuth
{
    public function handle($request, \Closure $next)
    {
        $token = $request->header('Authorization');
        if (!$token) {
            return json(['status' => (int) config('my.errorCode'), 'msg' => 'token不能为空']);
        }
        if (count(explode('.', $token)) <> 3) {
            return json(['status' => (int) config('my.errorCode'), 'msg' => 'token格式错误']);
        }

        $jwt = Jwt::getInstance();
        $jwt->setIss(config('my.jwt_iss'))
            ->setAud(config('my.jwt_aud'))
            ->setSecrect(config('my.jwt_secrect'))
            ->setToken($token);

        try {
            if ($jwt->decode()->getClaim('exp') < time()) {
                return json(['status' => (int) config('my.jwtExpireCode'), 'msg' => '登录过期，请重新打开小程序']);
            }
            if ($jwt->validate() && $jwt->verify()) {
                $decoded = $jwt->decode();
                $request->userInfo = $decoded->getClaim('uid');
                // 多应用上下文：老 token 没有 app_id 时置 0，由 Common 回落默认应用
                $request->appId    = $decoded->hasClaim('app_id') ? (int) $decoded->getClaim('app_id') : 0;
                $request->appCode  = $decoded->hasClaim('app_code') ? (string) $decoded->getClaim('app_code') : '';
                $request->tenantId = $decoded->hasClaim('tenant_id') ? (int) $decoded->getClaim('tenant_id') : 1;
                return $next($request);
            }
        } catch (\Firebase\JWT\ExpiredException $e) {
            return json(['status' => (int) config('my.jwtExpireCode'), 'msg' => '登录过期，请重新打开小程序']);
        } catch (\Exception $e) {
            return json(['status' => (int) config('my.jwtErrorCode'), 'msg' => 'token失效']);
        }

        return json(['status' => (int) config('my.jwtErrorCode'), 'msg' => 'token失效']);
    }
}
