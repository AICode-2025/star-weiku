<?php
/**
 * 补建原版中存在、但当前 bxb 库缺失的表（一次性脚本）
 * 运行：php database/patch_missing_tables.php
 */

// 数据库连接从 .env [DATABASE] 或环境变量读取，禁止硬编码口令
$envFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . '.env';
$env     = is_file($envFile) ? (parse_ini_file($envFile, true) ?: []) : [];
$dbConf  = $env['DATABASE'] ?? [];

$host    = getenv('DB_HOST') ?: ($dbConf['HOSTNAME'] ?? '127.0.0.1');
$port    = getenv('DB_PORT') ?: ($dbConf['HOSTPORT'] ?? '3306');
$dbName  = getenv('DB_NAME') ?: ($dbConf['DATABASE'] ?? 'bxb');
$dbUser  = getenv('DB_USER') ?: ($dbConf['USERNAME'] ?? 'root');
$dbPass  = getenv('DB_PASSWORD');
if ($dbPass === false) {
    $dbPass = $dbConf['PASSWORD'] ?? '';
}
$charset = $dbConf['CHARSET'] ?? 'utf8mb4';

$pdo = new PDO(
    sprintf('mysql:host=%s;port=%s;dbname=%s;charset=%s', $host, $port, $dbName, $charset),
    $dbUser,
    $dbPass,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);

$tables = [
    'cd_file_cat' => "CREATE TABLE IF NOT EXISTS `cd_file_cat` (
        `file_cat_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '编号',
        `file_cat_name` varchar(250) DEFAULT NULL COMMENT '名称',
        `sort` int(11) DEFAULT NULL COMMENT '排序',
        `createtime` int(10) DEFAULT NULL COMMENT '创建时间',
        `tenant_id` int(11) DEFAULT 1 COMMENT '租户',
        PRIMARY KEY (`file_cat_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC",

    'cd_upload_config' => "CREATE TABLE IF NOT EXISTS `cd_upload_config` (
        `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '编号',
        `title` varchar(250) DEFAULT NULL COMMENT '配置名称',
        `upload_replace` tinyint(4) DEFAULT NULL COMMENT '覆盖同名文件',
        `thumb_status` tinyint(4) DEFAULT NULL COMMENT '缩图开关',
        `thumb_width` varchar(250) DEFAULT NULL COMMENT '缩放宽度',
        `thumb_height` varchar(250) DEFAULT NULL COMMENT '缩放高度',
        `thumb_type` smallint(6) DEFAULT NULL COMMENT '缩图方式',
        `tenant_id` int(11) DEFAULT 1 COMMENT '租户',
        PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC",

    'cd_template' => "CREATE TABLE IF NOT EXISTS `cd_template` (
        `template_id` int(11) NOT NULL AUTO_INCREMENT,
        `template_name` varchar(250) DEFAULT NULL COMMENT '名称',
        `template_img` varchar(250) DEFAULT NULL COMMENT '示例图',
        `template_images` text COMMENT '组图',
        `template_desc` text COMMENT '描述',
        `template_price` varchar(250) DEFAULT NULL COMMENT '价格',
        `createtime` int(10) DEFAULT NULL COMMENT '创建时间',
        PRIMARY KEY (`template_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC",

    'cd_custom_style' => "CREATE TABLE IF NOT EXISTS `cd_custom_style` (
        `custom_style_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '编号',
        `name` varchar(50) NOT NULL,
        `data` text NOT NULL,
        PRIMARY KEY (`custom_style_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC",

    'cd_mini_upload' => "CREATE TABLE IF NOT EXISTS `cd_mini_upload` (
        `mini_upload_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '编号',
        `version_id` varchar(250) DEFAULT NULL COMMENT '版本号',
        `version_desc` text COMMENT '版本描述',
        `createtime` int(10) DEFAULT NULL COMMENT '上传时间',
        `tenant_id` int(11) DEFAULT 1 COMMENT '租户',
        PRIMARY KEY (`mini_upload_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC",

    'cd_sys_update' => "CREATE TABLE IF NOT EXISTS `cd_sys_update` (
        `sys_update_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '编号',
        `sys_update_no` varchar(250) DEFAULT NULL COMMENT '升级版本号',
        `createtime` int(10) DEFAULT NULL COMMENT '升级时间',
        `sys_update_desc` text COMMENT '更新内容',
        PRIMARY KEY (`sys_update_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC",

    'cd_tenant' => "CREATE TABLE IF NOT EXISTS `cd_tenant` (
        `tenant_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '编号',
        `tenant_username` varchar(250) DEFAULT NULL COMMENT '登录名',
        `tenant_password` varchar(250) DEFAULT NULL COMMENT '登录密码',
        `tenant_realname` varchar(250) DEFAULT NULL COMMENT '实名',
        `tenant_mobilephone` varchar(250) DEFAULT NULL COMMENT '手机号',
        `tenant_domain` varchar(250) DEFAULT NULL COMMENT '绑定域名',
        `tenant_headimg` varchar(250) DEFAULT NULL COMMENT '头像',
        `tenant_expiretime` int(10) DEFAULT NULL COMMENT '有效期',
        `createtime` int(10) DEFAULT NULL COMMENT '创建时间',
        `is_del` tinyint(1) DEFAULT 0 COMMENT '是否删除',
        PRIMARY KEY (`tenant_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC",
];

foreach ($tables as $name => $ddl) {
    $pdo->exec($ddl);
    echo "created/checked: {$name}\n";
}

// 上传配置默认记录（原版仅 1 条）
if ((int) $pdo->query('SELECT COUNT(*) FROM cd_upload_config')->fetchColumn() === 0) {
    $pdo->exec("INSERT INTO cd_upload_config
        (title, upload_replace, thumb_status, thumb_width, thumb_height, thumb_type, tenant_id)
        VALUES ('本地', 0, 0, '600', '600', 1, 1)");
    echo "seeded: cd_upload_config\n";
}

$stmt = $pdo->prepare("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = ?");
$stmt->execute([$dbName]);
echo 'table total: ' . $stmt->fetchColumn() . "\n";
