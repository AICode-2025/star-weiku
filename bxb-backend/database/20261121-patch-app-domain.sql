-- ============================================================
-- 星辰微库 · B5 自定义域名与 Web 隔离补丁（幂等，可重复执行）
-- 内容：
--   1. cd_app_domain 应用域名绑定表
--   2. cd_app.is_default 兜底标记（与 B0 补丁等价；不存在才加）
--   3. cd_topic_sucai / cd_sucai_type 补 app_id 与索引，并回填专题关联
-- 说明：只加表/加列/加索引，不删除任何数据；不写入任何域名记录，
--       域名由部署时在后台或运维按实际环境绑定（绑定为 site 才参与 Host 解析）。
-- ============================================================
SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- 1. 应用域名绑定表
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
-- 2. 补列（幂等）：无列才加，已有列跳过
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS `bxb_patch_b5_column`;
DELIMITER $$
CREATE PROCEDURE `bxb_patch_b5_column`(IN tbl VARCHAR(64), IN col VARCHAR(64), IN colDef VARCHAR(255))
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl AND COLUMN_NAME = col
  ) THEN
    SET @ddl = CONCAT('ALTER TABLE `', tbl, '` ADD COLUMN `', col, '` ', colDef);
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS `bxb_patch_b5_index`;
DELIMITER $$
CREATE PROCEDURE `bxb_patch_b5_index`(IN tbl VARCHAR(64), IN idx VARCHAR(64))
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl AND INDEX_NAME = idx
  ) THEN
    SET @ddl = CONCAT('ALTER TABLE `', tbl, '` ADD KEY `', idx, '` (`app_id`)');
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

-- cd_app.is_default：未指定应用时的兜底应用（全表最多一条为 1）
CALL `bxb_patch_b5_column`('cd_app', 'is_default', 'tinyint(1) NOT NULL DEFAULT 0 COMMENT ''未指定应用时的兜底应用，全表最多一条为1''');

-- 专题-素材关联：C 端专题列表按应用过滤，必须先有 app_id
CALL `bxb_patch_b5_column`('cd_topic_sucai', 'app_id', 'int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID''');
CALL `bxb_patch_b5_index`('cd_topic_sucai', 'idx_app');

-- 素材类型字典：C 端筛选与展示按应用隔离
CALL `bxb_patch_b5_column`('cd_sucai_type', 'app_id', 'int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID''');
CALL `bxb_patch_b5_index`('cd_sucai_type', 'idx_app');

DROP PROCEDURE IF EXISTS `bxb_patch_b5_column`;
DROP PROCEDURE IF EXISTS `bxb_patch_b5_index`;

-- ------------------------------------------------------------
-- 3. 回填与兜底标记
-- ------------------------------------------------------------
-- 专题关联按所属专题归属应用回填（历史数据全部归知识付费时无变化）
UPDATE `cd_topic_sucai` ts
  JOIN `cd_sucai_topic` t ON ts.sucai_topic_id = t.sucai_topic_id
   SET ts.app_id = t.app_id
 WHERE ts.app_id <> t.app_id;

-- 无默认应用时把 kb 置为默认，保证单站点存量行为可解析
SET @b5_has_default = (SELECT COUNT(*) FROM `cd_app` WHERE `is_default` = 1);
SET @b5_kb_id       = (SELECT `app_id` FROM `cd_app` WHERE `app_code` = 'kb' ORDER BY `app_id` LIMIT 1);
SET @b5_fallback_id = (SELECT `app_id` FROM `cd_app` WHERE `status` = 1 ORDER BY `app_id` LIMIT 1);
UPDATE `cd_app`
   SET `is_default` = 1
 WHERE `app_id` = COALESCE(@b5_kb_id, @b5_fallback_id, 0)
   AND @b5_has_default = 0;

-- 执行后自检：应返回 cd_app 默认标记与域名表结构
SELECT `app_id`, `app_code`, `is_default` FROM `cd_app` ORDER BY `app_id`;
