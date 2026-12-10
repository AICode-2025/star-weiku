-- ============================================================
-- 星辰微库 · 二期补充表（运营配置 / 升级记录 / 社群）
-- 与 schema.sql 配合使用，可重复执行
-- ============================================================
-- 在目标库中执行本文件（不硬编码库名）
SET NAMES utf8mb4;

-- 热搜词
CREATE TABLE IF NOT EXISTS `cd_hot_keyword` (
  `hot_keyword_id`    int unsigned NOT NULL AUTO_INCREMENT,
  `hot_keyword_name`  varchar(100) NOT NULL DEFAULT '',
  `hot_keyword_count` int DEFAULT 1,
  `sort`              int NOT NULL DEFAULT 0,
  `status`            tinyint(1) NOT NULL DEFAULT 1,
  `tenant_id`         int unsigned NOT NULL DEFAULT 1,
  `create_time`       int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`hot_keyword_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='热搜词';

-- 文档后缀图标
CREATE TABLE IF NOT EXISTS `cd_doc_icon` (
  `doc_icon_id` int unsigned NOT NULL AUTO_INCREMENT,
  `ext`    varchar(20) NOT NULL DEFAULT '',
  `icon`   varchar(255) NOT NULL DEFAULT '',
  `color`  varchar(20) NOT NULL DEFAULT '',
  `sort`   int NOT NULL DEFAULT 0,
  PRIMARY KEY (`doc_icon_id`),
  UNIQUE KEY `uk_ext` (`ext`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文档图标';

-- 主题样式
CREATE TABLE IF NOT EXISTS `cd_my_style` (
  `my_style_id`      int unsigned NOT NULL AUTO_INCREMENT,
  `my_style_name`    varchar(50) NOT NULL DEFAULT '',
  `my_style_img`     varchar(250) DEFAULT '',
  `my_style_content` text,
  `createtime`       int DEFAULT NULL COMMENT '创建时间',
  `is_current_style` tinyint(1) NOT NULL DEFAULT 0,
  `updatetime`       int DEFAULT NULL COMMENT '更新时间',
  `tenant_id`        int unsigned NOT NULL DEFAULT 1,
  PRIMARY KEY (`my_style_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='主题样式';

-- 小程序业务配置（KV）
CREATE TABLE IF NOT EXISTS `cd_miniprogram` (
  `id`        int unsigned NOT NULL AUTO_INCREMENT,
  `name`      varchar(64) NOT NULL DEFAULT '',
  `data`      text,
  `tenant_id` int unsigned NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_name_tenant` (`name`,`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='小程序配置KV';

-- 会员升级记录
CREATE TABLE IF NOT EXISTS `cd_user_upgrade` (
  `user_upgrade_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`      int unsigned NOT NULL DEFAULT 0,
  `orin_vip_id`  int unsigned NOT NULL DEFAULT 0,
  `new_vip_id`   int unsigned NOT NULL DEFAULT 0,
  `user_score`   decimal(12,2) NOT NULL DEFAULT 0.00,
  `tenant_id`    int unsigned NOT NULL DEFAULT 1,
  `create_time`  int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_upgrade_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员升级记录';

-- 社群
CREATE TABLE IF NOT EXISTS `cd_social_group` (
  `social_group_id` int unsigned NOT NULL AUTO_INCREMENT,
  `name`       varchar(100) NOT NULL DEFAULT '',
  `qrcode`     varchar(255) NOT NULL DEFAULT '',
  `status`     tinyint(1) NOT NULL DEFAULT 1,
  `tenant_id`  int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`social_group_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='社群';

-- 初始数据
INSERT INTO `cd_hot_keyword` (`hot_keyword_name`,`hot_keyword_count`,`sort`,`status`,`tenant_id`,`create_time`)
SELECT '素材',1,1,1,1,UNIX_TIMESTAMP() FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `cd_hot_keyword`);

INSERT INTO `cd_doc_icon` (`ext`,`icon`,`color`,`sort`) VALUES
  ('pdf','pdf','#e74c3c',1),('doc','doc','#2b579a',2),('docx','doc','#2b579a',3),
  ('xls','xls','#217346',4),('xlsx','xls','#217346',5),('ppt','ppt','#d24726',6),
  ('pptx','ppt','#d24726',7),('zip','zip','#f39c12',8),('rar','zip','#f39c12',9),
  ('txt','txt','#7f8c8d',10),('mp4','video','#9b59b6',11),('mp3','audio','#1abc9c',12)
ON DUPLICATE KEY UPDATE `color`=VALUES(`color`);

INSERT INTO `cd_miniprogram` (`name`,`data`,`tenant_id`) VALUES
  ('is_open_vip','1',1),('is_open_distri','1',1),('first_distri_per','0.10',1),
  ('second_distri_per','0.05',1),('withdraw_rate','0.05',1),('min_withdraw_money','3',1),
  ('withdraw_verify_money','200',1),('sign_score','10',1),('vip_score','100',1),
  ('invite_score','30',1),('sucai_score','30',1),('day_video_limit','2',1),
  ('day_unlock_limit','5',1),('task_logic','2',1),('copyright','',1)
ON DUPLICATE KEY UPDATE `data`=VALUES(`data`);

SELECT 'schema_p2 done' AS result;
