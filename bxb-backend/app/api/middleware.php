<?php
// 全局中间件定义文件
// H5 端请求会带 X-App-Code（多应用标识），需在 CORS 白名单中显式放行
return [
    [think\middleware\AllowCrossDomain::class, [[
        'Access-Control-Allow-Headers' => 'Authorization, Content-Type, If-Match, If-Modified-Since, If-None-Match, If-Unmodified-Since, X-CSRF-TOKEN, X-Requested-With, X-App-Code',
    ]]],
];
