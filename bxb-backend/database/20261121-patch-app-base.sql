-- ============================================================
-- 星辰微库 · 多应用后台 B0 数据地基补丁（2026-11-21）
-- 覆盖方案 #1、#2 与 6.2.1 补列表；只加表 / 加列 / 加索引 / 换配置与字段字典唯一键。
--
-- 幂等：全部语句可重复执行（information_schema 判定 + INSERT IGNORE）。
-- 不含 cd_user 唯一键（uk_openid → uk_app_openid）：该项由 B3/#22 与
-- app/api/controller/User.php 同批执行，避免出现「键已换、代码未换」的串号窗口。
--
-- 执行顺序：本文件 → schema 无改动 → 代码发布（B1）。
-- ============================================================
SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- 1) 管理员 × 应用授权
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cd_admin_app` (
  `id`            int unsigned NOT NULL AUTO_INCREMENT,
  `admin_user_id` int unsigned NOT NULL DEFAULT 0,
  `app_id`        int unsigned NOT NULL DEFAULT 0,
  `role_id`       int unsigned NOT NULL DEFAULT 0 COMMENT '0=沿用 cd_admin_user.role_id',
  `is_default`    tinyint(1) NOT NULL DEFAULT 0,
  `status`        tinyint(1) NOT NULL DEFAULT 1,
  `create_time`   int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_app` (`admin_user_id`,`app_id`),
  KEY `idx_app` (`app_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员应用授权';

-- ------------------------------------------------------------
-- 2) 应用功能开关（模块级；无记录 = 开启）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cd_app_feature` (
  `id`          int unsigned NOT NULL AUTO_INCREMENT,
  `app_id`      int unsigned NOT NULL DEFAULT 0,
  `feature_key` varchar(64) NOT NULL DEFAULT '',
  `enabled`     tinyint(1) NOT NULL DEFAULT 1,
  `update_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_app_feature` (`app_id`,`feature_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应用功能开关';

-- ------------------------------------------------------------
-- 3) 应用微信凭据（敏感列存 AES-256-GCM 密文，页面由 B6 接入）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cd_app_wechat` (
  `app_id`              int unsigned NOT NULL,
  `wechat_appid`        varchar(64)  NOT NULL DEFAULT '' COMMENT '小程序AppID',
  `h5_app_id`           varchar(64)  NOT NULL DEFAULT '' COMMENT '公众号AppID，H5支付用',
  `h5_appsecret_enc`    varchar(512) NOT NULL DEFAULT '' COMMENT '公众号AppSecret（网页授权/access_token）',
  `app_app_id`          varchar(64)  NOT NULL DEFAULT '' COMMENT '开放平台AppID，APP支付用',
  `appsecret_enc`       varchar(512) NOT NULL DEFAULT '',
  `mch_id`              varchar(32)  NOT NULL DEFAULT '',
  `api_key_enc`         varchar(512) NOT NULL DEFAULT '',
  `api_v3_key_enc`      varchar(512) NOT NULL DEFAULT '',
  `cert_path`           varchar(255) NOT NULL DEFAULT '',
  `key_path`            varchar(255) NOT NULL DEFAULT '',
  `transfer_scene_id`   varchar(32)  NOT NULL DEFAULT '' COMMENT '商家转账场景ID',
  `notify_url`          varchar(255) NOT NULL DEFAULT '' COMMENT '留空用全局固定回调',
  `transfer_notify_url` varchar(255) NOT NULL DEFAULT '',
  `api_key_prev_enc`    varchar(512) NOT NULL DEFAULT '' COMMENT '轮换前的APIv2密钥（24h内验签兜底）',
  `api_v3_key_prev_enc` varchar(512) NOT NULL DEFAULT '' COMMENT '轮换前的APIv3密钥（24h内解密兜底）',
  `key_rotated_at`      int unsigned NOT NULL DEFAULT 0,
  `cert_updated_at`     int unsigned NOT NULL DEFAULT 0,
  `last_check_time`     int unsigned NOT NULL DEFAULT 0,
  `last_check_result`   varchar(500) NOT NULL DEFAULT '',
  `update_time`         int unsigned NOT NULL DEFAULT 0,
  `update_admin_id`     int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`app_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应用微信凭据';

-- ------------------------------------------------------------
-- 4) 应用类型模板（类型即数据）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cd_app_type` (
  `type_code`        varchar(32) NOT NULL,
  `name`             varchar(64) NOT NULL DEFAULT '',
  `feature_template` text COMMENT '默认功能开关 JSON，如 {"sucai":1,"order":1}',
  `default_config`   text COMMENT '建应用时写入的少量必填配置 JSON',
  `status`           tinyint(1) NOT NULL DEFAULT 1,
  `create_time`      int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`type_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应用类型模板';

-- ------------------------------------------------------------
-- 5) 应用域名绑定（site 才参与 Host 解析；api 仅登记）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cd_app_domain` (
  `id`          int unsigned NOT NULL AUTO_INCREMENT,
  `app_id`      int unsigned NOT NULL DEFAULT 0,
  `domain`      varchar(190) NOT NULL DEFAULT '' COMMENT '小写、不含协议与端口；支持 *.foo.com',
  `usage_type`  varchar(16) NOT NULL DEFAULT 'site' COMMENT 'site=H5/PC站点，参与Host解析；api=接口域名，仅登记',
  `is_primary`  tinyint(1) NOT NULL DEFAULT 0,
  `status`      tinyint(1) NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  `update_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_domain` (`domain`),
  KEY `idx_app` (`app_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应用域名绑定';

-- ------------------------------------------------------------
-- 6) cd_app 补类型与默认标记（替代代码里的 kb 兜底）
-- ------------------------------------------------------------
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_app' AND COLUMN_NAME = 'app_type') = 0,
  'ALTER TABLE `cd_app` ADD COLUMN `app_type` varchar(32) NOT NULL DEFAULT ''knowledge'' COMMENT ''类型：knowledge/psychological/ecommerce/affiliate/custom''',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_app' AND COLUMN_NAME = 'is_default') = 0,
  'ALTER TABLE `cd_app` ADD COLUMN `is_default` tinyint(1) NOT NULL DEFAULT 0 COMMENT ''未指定应用时的兜底应用，全表最多一条为1''',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 7) cd_node 功能标签（空 = 通用菜单，不校验）
-- ------------------------------------------------------------
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_node' AND COLUMN_NAME = 'feature_key') = 0,
  'ALTER TABLE `cd_node` ADD COLUMN `feature_key` varchar(64) NOT NULL DEFAULT '''' COMMENT ''业务模块键，空=通用''',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 8) 6.2.1 需补列的 6 张表：app_id + idx_app
--    存量数据默认归 kb(app_id=1)，无需逐行回填
-- ------------------------------------------------------------
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_file' AND COLUMN_NAME = 'app_id') = 0,
  'ALTER TABLE `cd_file` ADD COLUMN `app_id` int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID'', ADD KEY `idx_app` (`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_mini_upload' AND COLUMN_NAME = 'app_id') = 0,
  'ALTER TABLE `cd_mini_upload` ADD COLUMN `app_id` int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID'', ADD KEY `idx_app` (`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_doc_icon' AND COLUMN_NAME = 'app_id') = 0,
  'ALTER TABLE `cd_doc_icon` ADD COLUMN `app_id` int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID'', ADD KEY `idx_app` (`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_sucai_type' AND COLUMN_NAME = 'app_id') = 0,
  'ALTER TABLE `cd_sucai_type` ADD COLUMN `app_id` int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID'', ADD KEY `idx_app` (`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_sucai_report_type' AND COLUMN_NAME = 'app_id') = 0,
  'ALTER TABLE `cd_sucai_report_type` ADD COLUMN `app_id` int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID'', ADD KEY `idx_app` (`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_topic_sucai' AND COLUMN_NAME = 'app_id') = 0,
  'ALTER TABLE `cd_topic_sucai` ADD COLUMN `app_id` int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID'', ADD KEY `idx_app` (`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 文件去重按应用：同图两应用可各存一份
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_file' AND INDEX_NAME = 'idx_app_hash') = 0,
  'ALTER TABLE `cd_file` ADD KEY `idx_app_hash` (`app_id`,`hash`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 专题-素材关联：按父表回填，再补组合索引
UPDATE `cd_topic_sucai` ts
  JOIN `cd_sucai_topic` t ON ts.`sucai_topic_id` = t.`sucai_topic_id`
SET ts.`app_id` = t.`app_id`
WHERE ts.`app_id` <> t.`app_id`;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_topic_sucai' AND INDEX_NAME = 'idx_app_sucai') = 0,
  'ALTER TABLE `cd_topic_sucai` ADD KEY `idx_app_sucai` (`app_id`,`sucai_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_topic_sucai' AND INDEX_NAME = 'idx_app_topic') = 0,
  'ALTER TABLE `cd_topic_sucai` ADD KEY `idx_app_topic` (`app_id`,`sucai_topic_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 9) 配置类唯一键：(name, tenant_id) → (name, app_id)
--    cd_user 唯一键不在此处，见文件头说明
-- ------------------------------------------------------------
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_config' AND INDEX_NAME = 'uk_name_tenant') > 0,
  'ALTER TABLE `cd_config` DROP INDEX `uk_name_tenant`',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_config' AND INDEX_NAME = 'uk_name_app') = 0,
  'ALTER TABLE `cd_config` ADD UNIQUE KEY `uk_name_app` (`name`,`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_miniprogram' AND INDEX_NAME = 'uk_name_tenant') > 0,
  'ALTER TABLE `cd_miniprogram` DROP INDEX `uk_name_tenant`',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_miniprogram' AND INDEX_NAME = 'uk_name_app') = 0,
  'ALTER TABLE `cd_miniprogram` ADD UNIQUE KEY `uk_name_app` (`name`,`app_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 字段字典按应用隔离：uk_ext(ext) → uk_app_ext(app_id, ext)
-- 否则新应用复制图标字典时，同 ext 直接撞唯一键
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_doc_icon' AND INDEX_NAME = 'uk_ext') > 0,
  'ALTER TABLE `cd_doc_icon` DROP INDEX `uk_ext`',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_doc_icon' AND INDEX_NAME = 'uk_app_ext') = 0,
  'ALTER TABLE `cd_doc_icon` ADD UNIQUE KEY `uk_app_ext` (`app_id`,`ext`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 10) 种子：应用类型五条
-- ------------------------------------------------------------
INSERT INTO `cd_app_type` (`type_code`,`name`,`feature_template`,`default_config`,`status`,`create_time`) VALUES
('knowledge','知识付费','{"sucai":1,"order":1,"vip":1,"score":1,"rebate":1,"withdraw":1,"author":1,"spread":1,"task":1,"cms":1,"report":1,"system":1}','{}',1,UNIX_TIMESTAMP()),
('psychological','心理测评','{"system":1,"withdraw":1}','{}',1,UNIX_TIMESTAMP()),
('ecommerce','跨境电商','{"sucai":1,"order":1,"vip":1,"score":1,"withdraw":1,"rebate":1,"spread":1,"system":1}','{}',1,UNIX_TIMESTAMP()),
('affiliate','带货统计','{"order":1,"report":1,"system":1}','{}',1,UNIX_TIMESTAMP()),
('custom','自定义','{"system":1}','{}',1,UNIX_TIMESTAMP())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- ------------------------------------------------------------
-- 11) 种子：现有应用类型与默认应用标记
-- ------------------------------------------------------------
UPDATE `cd_app` SET `is_default` = 1 WHERE `app_code` = 'kb';
UPDATE `cd_app` SET `app_type` = 'knowledge' WHERE `app_code` = 'kb' AND `app_type` IN ('', 'knowledge');
UPDATE `cd_app` SET `app_type` = 'psychological' WHERE `app_code` = 'psy' AND `app_type` IN ('', 'knowledge');

-- ------------------------------------------------------------
-- 12) 种子：kb 初始域名（后台固定域名，H5/PC 站点）
-- ------------------------------------------------------------
INSERT IGNORE INTO `cd_app_domain` (`app_id`,`domain`,`usage_type`,`is_primary`,`status`,`create_time`,`update_time`)
SELECT `app_id`, 'wk.zwxc.cc', 'site', 1, 1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP()
FROM `cd_app` WHERE `app_code` = 'kb' LIMIT 1;

-- ------------------------------------------------------------
-- 13) 种子：功能开关（无记录=开启，此处显式落库便于后台查看/调整）
--     kb = knowledge 模板全开；psy = psychological 模板（system/withdraw 开，其余关）
-- ------------------------------------------------------------
INSERT IGNORE INTO `cd_app_feature` (`app_id`,`feature_key`,`enabled`,`update_time`)
SELECT a.`app_id`, k.`feature_key`, 1, UNIX_TIMESTAMP()
FROM `cd_app` a
JOIN (
  SELECT 'sucai' AS feature_key UNION ALL SELECT 'order' UNION ALL SELECT 'vip' UNION ALL
  SELECT 'score' UNION ALL SELECT 'rebate' UNION ALL SELECT 'withdraw' UNION ALL
  SELECT 'author' UNION ALL SELECT 'spread' UNION ALL SELECT 'task' UNION ALL
  SELECT 'cms' UNION ALL SELECT 'report' UNION ALL SELECT 'system'
) k
WHERE a.`app_code` = 'kb';

INSERT IGNORE INTO `cd_app_feature` (`app_id`,`feature_key`,`enabled`,`update_time`)
SELECT a.`app_id`, k.`feature_key`, k.`enabled`, UNIX_TIMESTAMP()
FROM `cd_app` a
JOIN (
  SELECT 'sucai' AS feature_key, 0 AS enabled UNION ALL SELECT 'order', 0 UNION ALL
  SELECT 'vip', 0 UNION ALL SELECT 'score', 0 UNION ALL SELECT 'rebate', 0 UNION ALL
  SELECT 'withdraw', 1 UNION ALL SELECT 'author', 0 UNION ALL SELECT 'spread', 0 UNION ALL
  SELECT 'task', 0 UNION ALL SELECT 'cms', 0 UNION ALL SELECT 'report', 0 UNION ALL
  SELECT 'system', 1
) k
WHERE a.`app_code` = 'psy';

-- ------------------------------------------------------------
-- 14) 种子：超管授权全部启用应用（普通账号需在「应用授权」中显式绑定）
-- ------------------------------------------------------------
INSERT IGNORE INTO `cd_admin_app` (`admin_user_id`,`app_id`,`role_id`,`is_default`,`status`,`create_time`)
SELECT u.`admin_user_id`, a.`app_id`, 0, IF(a.`is_default` = 1, 1, 0), 1, UNIX_TIMESTAMP()
FROM `cd_admin_user` u
JOIN `cd_app` a ON a.`status` = 1
WHERE u.`role_id` = 1 AND u.`status` = 1;

-- ------------------------------------------------------------
-- 15) 执行后自检
-- ------------------------------------------------------------
SELECT `app_id`, `app_code`, `name`, `app_type`, `is_default`, `status` FROM `cd_app` ORDER BY `app_id`;
SELECT `app_id`, COUNT(*) AS feature_total, SUM(`enabled` = 1) AS feature_on FROM `cd_app_feature` GROUP BY `app_id`;
SELECT COUNT(*) AS admin_app_rows FROM `cd_admin_app`;
SELECT COUNT(*) AS topic_sucai_mismatch FROM `cd_topic_sucai` ts
  JOIN `cd_sucai_topic` t ON ts.`sucai_topic_id` = t.`sucai_topic_id`
  WHERE ts.`app_id` <> t.`app_id`;
