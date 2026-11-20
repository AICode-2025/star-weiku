-- ============================================================
-- 多应用 · 微信支付凭据（B6/B7 第一部分）
-- 幂等：可重复执行
-- 内容：
--   1. cd_app_wechat        每应用一行支付凭据（敏感字段 AES-256-GCM 密文）
--   2. cd_app_wechat_log    凭据变更审计（只记字段名与掩码）
--   3. 后台菜单节点（仅超管使用）
-- 说明：cd_app_feature 由 T1 的 patch_admin_app.sql 创建；
--       本脚本不修改任何业务表结构。
-- ============================================================
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `cd_app_wechat` (
  `app_id`         int unsigned NOT NULL,
  `wechat_appid`   varchar(64)  NOT NULL DEFAULT '' COMMENT '小程序AppID',
  `h5_app_id`      varchar(64)  NOT NULL DEFAULT '' COMMENT '公众号AppID，H5支付用',
  `h5_appsecret_enc` varchar(512) NOT NULL DEFAULT '' COMMENT '公众号AppSecret（网页授权/access_token）',
  `app_app_id`     varchar(64)  NOT NULL DEFAULT '' COMMENT '开放平台AppID，APP支付用',
  `appsecret_enc`  varchar(512) NOT NULL DEFAULT '',
  `mch_id`         varchar(32)  NOT NULL DEFAULT '',
  `api_key_enc`    varchar(512) NOT NULL DEFAULT '',
  `api_v3_key_enc` varchar(512) NOT NULL DEFAULT '',
  `cert_path`      varchar(255) NOT NULL DEFAULT '',
  `key_path`       varchar(255) NOT NULL DEFAULT '',
  `transfer_scene_id`   varchar(32)  NOT NULL DEFAULT '' COMMENT '商家转账场景ID',
  `notify_url`          varchar(255) NOT NULL DEFAULT '' COMMENT '留空用全局固定回调',
  `transfer_notify_url` varchar(255) NOT NULL DEFAULT '',
  `api_key_prev_enc`     varchar(512) NOT NULL DEFAULT '' COMMENT '轮换前的APIv2密钥（24h内验签兜底）',
  `api_v3_key_prev_enc`  varchar(512) NOT NULL DEFAULT '' COMMENT '轮换前的APIv3密钥（24h内解密兜底）',
  `key_rotated_at`       int unsigned NOT NULL DEFAULT 0,
  `cert_updated_at`      int unsigned NOT NULL DEFAULT 0,
  `last_check_time`      int unsigned NOT NULL DEFAULT 0,
  `last_check_result`    varchar(500) NOT NULL DEFAULT '',
  `enabled`        tinyint(1) NOT NULL DEFAULT 1 COMMENT '应用支付凭据开关',
  `update_time`    int unsigned NOT NULL DEFAULT 0,
  `update_admin_id` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`app_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应用微信凭据';

-- 兼容已建表但缺少 enabled 列的环境
SET @has_enabled := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_app_wechat' AND COLUMN_NAME = 'enabled'
);
SET @ddl := IF(@has_enabled = 0,
  'ALTER TABLE `cd_app_wechat` ADD COLUMN `enabled` tinyint(1) NOT NULL DEFAULT 1 COMMENT ''应用支付凭据开关'' AFTER `last_check_result`',
  'SELECT 1');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS `cd_app_wechat_log` (
  `id`             int unsigned NOT NULL AUTO_INCREMENT,
  `app_id`         int unsigned NOT NULL DEFAULT 0,
  `admin_user_id`  int unsigned NOT NULL DEFAULT 0,
  `admin_username` varchar(100) NOT NULL DEFAULT '',
  `action`         varchar(32)  NOT NULL DEFAULT '' COMMENT 'save/cert_upload/self_check/rollback/withdraw_switch',
  `changed_fields` text COMMENT 'JSON：字段名 + 掩码前后值',
  `result`         varchar(32)  NOT NULL DEFAULT '' COMMENT 'ok/fail',
  `ip`             varchar(46)  NOT NULL DEFAULT '',
  `useragent`      varchar(500) NOT NULL DEFAULT '',
  `create_time`    int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_app_time` (`app_id`,`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应用支付配置变更日志';

-- ------------------------------------------------------------
-- 后台菜单：系统设置(600) 下新增「应用支付配置」
-- 仅超管可见；普通角色即使被授权，控制器内部仍会二次拒绝
-- ------------------------------------------------------------
INSERT INTO `cd_node` (`title`, `val`, `pid`, `sortid`, `status`, `is_menu`, `icon`)
SELECT '应用支付配置', 'admin/AppWechat/index', 600, 9, 1, 1, ''
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `cd_node` WHERE `val` = 'admin/AppWechat/index');

INSERT INTO `cd_node` (`title`, `val`, `pid`, `sortid`, `status`, `is_menu`, `icon`)
SELECT '支付配置保存', 'admin/AppWechat/save', n.id, 0, 1, 0, ''
FROM `cd_node` n
WHERE n.`val` = 'admin/AppWechat/index'
  AND NOT EXISTS (SELECT 1 FROM `cd_node` WHERE `val` = 'admin/AppWechat/save')
LIMIT 1;

INSERT INTO `cd_node` (`title`, `val`, `pid`, `sortid`, `status`, `is_menu`, `icon`)
SELECT '支付证书上传', 'admin/AppWechat/certUpload', n.id, 0, 1, 0, ''
FROM `cd_node` n
WHERE n.`val` = 'admin/AppWechat/index'
  AND NOT EXISTS (SELECT 1 FROM `cd_node` WHERE `val` = 'admin/AppWechat/certUpload')
LIMIT 1;

INSERT INTO `cd_node` (`title`, `val`, `pid`, `sortid`, `status`, `is_menu`, `icon`)
SELECT '支付配置自检', 'admin/AppWechat/selfCheck', n.id, 0, 1, 0, ''
FROM `cd_node` n
WHERE n.`val` = 'admin/AppWechat/index'
  AND NOT EXISTS (SELECT 1 FROM `cd_node` WHERE `val` = 'admin/AppWechat/selfCheck')
LIMIT 1;

INSERT INTO `cd_node` (`title`, `val`, `pid`, `sortid`, `status`, `is_menu`, `icon`)
SELECT '支付密钥回滚', 'admin/AppWechat/rollback', n.id, 0, 1, 0, ''
FROM `cd_node` n
WHERE n.`val` = 'admin/AppWechat/index'
  AND NOT EXISTS (SELECT 1 FROM `cd_node` WHERE `val` = 'admin/AppWechat/rollback')
LIMIT 1;

INSERT INTO `cd_node` (`title`, `val`, `pid`, `sortid`, `status`, `is_menu`, `icon`)
SELECT '支付配置日志', 'admin/AppWechat/logs', n.id, 0, 1, 0, ''
FROM `cd_node` n
WHERE n.`val` = 'admin/AppWechat/index'
  AND NOT EXISTS (SELECT 1 FROM `cd_node` WHERE `val` = 'admin/AppWechat/logs')
LIMIT 1;

-- 执行后自检
SELECT `id`, `title`, `val`, `pid` FROM `cd_node` WHERE `val` LIKE 'admin/AppWechat/%' ORDER BY `id`;
