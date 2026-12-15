<?php
// +----------------------------------------------------------------------
// | 星辰微库后端 · 业务配置
// | 密钥类配置请填写到 .env 或本文件对应项（当前留空，避免泄露）
// +----------------------------------------------------------------------
return [

    // ---------------- 基础 ----------------
    'upload_dir'        => './uploads',        // 文件上传根目录
    'upload_subdir'     => 'Ym',               // 上传二级目录（日期格式）
    // 后台免鉴权 URL（保留框架默认，按需增删）
    'nocheck'           => [
        'admin/Login/verify', 'admin/Login/index', 'admin/Index/index', 'admin/Index/main',
        'admin/Login/out', 'admin/Upload/editorUpload', 'admin/Upload/uploadImages',
        'admin/Upload/uploadUeditor', 'admin/Upload/upload', 'admin/Upload/createFile',
        'admin/Upload/delFile', 'admin/Login/captcha',
    ],
    'img_show_status'   => true,
    'error_log_code'    => 500,
    'export_per_num'    => 50,
    'import_type'       => 'xls',
    'password_secrect'  => 'CHANGE_ME_PASSWORD_SECRET',  // 后台密码加密密钥，务必修改
    // 后台登录验证码：仅后台登录使用，默认开启；本地调试可在 .env 顶层写 ADMIN_LOGIN_CAPTCHA = false 关闭
    'login_captcha'     => env('ADMIN_LOGIN_CAPTCHA', true),

    // ---------------- CMS 静态页自动化 ----------------
    // 内容新增/修改/删除/上下架/排序/换栏目/推荐位变更后，同步重建所在栏目的列表页与详情页。
    // 阈值可调：超过 auto_gen_max_pages 的大栏目只标待生成，提示到「静态页生成」手动重建。
    'cms' => [
        'auto_gen'           => true,   // 保存即同步生成（false 时只标待生成）
        'auto_gen_max_pages' => 30,     // 单栏目列表分页上限
        'lock_wait'          => 2,      // 同栏目生成锁最长等待秒数
    ],

    // ---------------- API 返回码（前端契约） ----------------
    'api_input_log'     => false,     // 生产环境建议关闭
    'successCode'       => '200',     // 成功
    'errorCode'         => '201',     // 业务错误
    'jwtExpireCode'     => '101',     // 登录过期
    'jwtErrorCode'      => '102',     // token 失效

    // ---------------- JWT ----------------
    'jwt_expire_time'   => 86400 * 30,                  // 30 天
    // 签名密钥只存本机 .env 的 JWT_SECRET（64 位 hex，不入库、不落临时文件）
    // 轮换后旧 token 全部失效，已登录用户需重新登录（预期行为）
    'jwt_secrect'       => env('JWT_SECRET', ''),
    'jwt_iss'           => 'client.xhadmin',
    'jwt_aud'           => 'server.xhadmin',

    // ---------------- 多应用 ----------------
    // 站点显示名（微信 MWEB 支付场景等使用；后台站点名仍以 cd_config.site_title 为准）
    'site_name'         => '星辰微库',
    // 请求未携带 X-App-Code / app_code，且老 token 无 app_id 时的兜底应用
    'default_app_code'  => 'kb',
    'default_tenant_id' => 1,
    // 各应用自定义域名（前后端无感分流）；未配置时使用入口域名
    'api_base_domain'   => env('APP.API_BASE_DOMAIN', ''),

    // ---------------- 短信（按需填写） ----------------
    'juhe_sms_key'      => '',
    'juhe_sms_tempCode' => '',
    'jisu_sms_key'      => '',
    'jisu_sms_tempCode' => '',
    'ali_sms_accessKeyId'     => '',
    'ali_sms_accessKeySecret' => '',
    'ali_sms_signname'        => '',
    'ali_sms_tempCode'        => '',

    // ---------------- 对象存储（oss_status=false 时走本地） ----------------
    'oss_status'        => false,
    'oss_default_type'  => 'qiniuyun',   // ali / qiniuyun / tencent
    'ali_oss_accessKeyId'     => '',
    'ali_oss_accessKeySecret' => '',
    'ali_oss_endpoint'        => '',
    'ali_oss_bucket'          => '',
    'qny_oss_accessKey'       => '',
    'qny_oss_secretKey'       => '',
    'qny_oss_bucket'          => '',
    'qny_oss_domain'          => '',
    'tencent_oss_secretId'    => '',
    'tencent_oss_secretKey'   => '',
    'tencent_oss_bucket'      => '',            // 存储桶名，含 appid 后缀，如 bxb-1250000000
    'tencent_oss_region'      => '',            // 地域，如 ap-guangzhou
    'tencent_oss_domain'      => '',            // 可选：自定义 CDN 域名，留空用 COS 源站地址

    // ---------------- 上传 ----------------
    'api_upload_domain' => '',
    'api_upload_ext'    => 'jpg,jpeg,png,gif,webp,mp4,mp3,pdf,doc,docx,xls,xlsx,ppt,pptx,zip,rar',
    'api_upload_max'    => 200 * 1024 * 1024,
    'upload_hash_status' => true,
    'filed_name_status'  => false,
    'reset_button_status'=> false,
    'api_upload_auth'    => true,    // api 上传是否校验 token

    // 文档类素材（sucai_type_id=4）标题后缀白名单，留空不限制。
    // 原版规则：文档素材标题必须带后缀名，前端靠后缀判断图标与预览方式。
    'doc_ext' => 'pdf,doc,docx,xls,xlsx,ppt,pptx,txt,zip,rar',

    // ---------------- 小程序 / 公众号 ----------------
    'mini_program' => [
        'app_id' => env('WECHAT.APP_ID', ''),      // 小程序 appid（支付用这个）
        'secret' => env('WECHAT.SECRET', ''),
        // 后台「小程序上传」要上传的编译产物目录（HBuilderX 发行到微信小程序的产物）
        // 留空自动取 <项目根>/ZWXC-Star/unpackage/dist/build/mp-weixin
        'project_path' => env('WECHAT.PROJECT_PATH', ''),
    ],
    'official_accounts' => [
        'app_id' => '',      // 服务号 appid（H5 JSAPI 支付用）
        'secret' => '',
        'token'  => '',
    ],
    // H5 微信公众号网页授权（D-015）：凭据只来自 .env，空值不在加载期抛异常，
    // 由 User/h5OauthUrl、User/h5OauthLogin 调用时返回 411「公众号网页授权未配置」。
    'wechat_oauth' => [
        'appid'        => env('WECHAT_OAUTH_APPID', ''),        // 认证服务号 AppID
        'secret'       => env('WECHAT_OAUTH_SECRET', ''),       // 服务号 AppSecret（只进 .env/Vault）
        'redirect_uri' => env('WECHAT_OAUTH_REDIRECT_URI', ''), // 固定为 https://<H5域名>/static/oauth-callback.html
        'state_ttl'    => (int) env('WECHAT_OAUTH_STATE_TTL', 600), // 一次性 state 有效期（秒）
    ],

    // ---------------- 微信支付 ----------------
    // 说明：小程序支付用 mini_program.app_id + mch_id；H5 用 official_accounts.app_id
    'wechart_pay' => [
        'app_id'       => env('WXPAY.APP_ID', ''),   // 默认使用小程序 appid
        'app_app_id'   => env('WXPAY.APP_APP_ID', ''),   // 开放平台移动应用 appid（APP 支付必填；留空回落 app_id）
        'h5_app_id'    => env('WXPAY.H5_APP_ID', ''),   // H5(MWEB) 用 appid（留空回落 app_id）
        'mch_id'       => env('WXPAY.MCH_ID', ''),   // 商户号
        'key'          => env('WXPAY.API_V2_KEY', ''),   // APIv2 密钥
        'api_v3_key'   => env('WXPAY.API_V3_KEY', ''),   // APIv3 密钥（转账到零钱必须）
        'cert_path'    => env('WXPAY.CERT_PATH', ''),   // apiclient_cert.pem 绝对路径
        'key_path'     => env('WXPAY.KEY_PATH', ''),   // apiclient_key.pem 绝对路径
        'notify_url'   => env('WXPAY.NOTIFY_URL', ''),   // 支付回调地址，如 https://your.domain/api/SucaiOrder/notify
        'transfer_notify_url' => env('WXPAY.TRANSFER_NOTIFY_URL', ''), // 转账回调
        'transfer_scene_id'   => env('WXPAY.TRANSFER_SCENE_ID', ''), // 商家转账场景 ID（如 1000 现金奖励；提现必填）
        'transfer_scene_report_infos' => [], // 场景报备信息 [['info_type'=>..,'info_content'=>..]]
    ],
    'pay_display' => true,
    // 开发期支付模拟：已迁至 cd_config（name=pay_mock，按 app_id 区分），生产环境强制关闭。
    // 本项仅作旧数据兼容，真实来源见 app\api\service\AppWechatConfig::payMock()
    'pay_mock'    => false,

    // ---------------- 分销 / 提现 默认规则（可在 cd_config 覆盖） ----------------
    'distri' => [
        'is_open'        => true,
        'first_per'      => 0.10,   // 一级分润 10%
        'second_per'     => 0.05,   // 二级分润 5%
        'author_per'     => 0.70,   // 创作者分成 70%（可由 cd_config.author_distri_per 覆盖）
        'withdraw_rate'  => 0.05,   // 提现手续费 5%
        'min_withdraw'   => 3.00,   // 最低提现
        'verify_money'   => 200.00, // 超过则人工审核
    ],

    // ---------------- 积分默认规则 ----------------
    'score' => [
        'sign'        => 10,   // 签到
        'vip'         => 100,  // 开通会员
        'invite'      => 30,   // 邀请
        'publish'     => 30,   // 发布素材
        'publish_limit' => 3,  // 每日发布奖励上限
    ],

    // ---------------- 文件注释（代码生成器用） ----------------
    'comment' => [
        'api_comment'  => true,
        'file_comment' => true,
        'author'       => '',
        'contact'      => '',
    ],
];
