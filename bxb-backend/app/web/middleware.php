<?php
// Web 站点中间件定义文件
// 多应用：先把 Host 解析为应用写入 request->hostAppId，供 controller/Base 使用。
return [
    \app\api\middleware\AppHost::class,
];
