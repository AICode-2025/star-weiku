<?php
// 全局中间件定义文件
// H5 端请求会带 X-App-Code（多应用标识）与 X-Client-Platform（端标识，用于分端下单），
// 两者都必须在 CORS 白名单中显式放行，否则浏览器预检失败会导致全部接口不可用。
return [
    [think\middleware\AllowCrossDomain::class, [[
        'Access-Control-Allow-Headers' => 'Authorization, Content-Type, If-Match, If-Modified-Since, If-None-Match, If-Unmodified-Since, X-CSRF-TOKEN, X-Requested-With, X-App-Code, X-Client-Platform',
    ]]],
    // 多应用：Host → 应用上下文（只解析，供 AppService 做一致性校验）
    \app\api\middleware\AppHost::class,
];
