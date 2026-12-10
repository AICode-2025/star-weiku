-- ============================================================
-- 星辰微库 · B2 业务数据隔离补列补丁（独立迁移，勿并入 schema.sql）
-- 范围：15 张无 app_id 表中判定为「需补列」的 6 张
--   file / mini_upload / doc_icon / sucai_type / sucai_report_type / topic_sucai
-- 说明：只加列/加索引/回填，幂等可重复执行；9 张白名单表不加列。
-- 执行顺序：schema*.sql 之后、后台业务使用之前。
-- ============================================================
SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- 1. 通用补列：app_id + idx_app（表不存在或列已存在时跳过）
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS `bxb_app_scope_add_col`;
DELIMITER $$
CREATE PROCEDURE `bxb_app_scope_add_col`(IN tbl VARCHAR(64))
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl
  ) THEN
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl AND COLUMN_NAME = 'app_id'
    ) THEN
      SET @ddl = CONCAT(
        'ALTER TABLE `', tbl, '` ADD COLUMN `app_id` int unsigned NOT NULL DEFAULT 1 COMMENT ''应用ID''',
        ', ADD KEY `idx_app` (`app_id`)'
      );
      PREPARE stmt FROM @ddl;
      EXECUTE stmt;
      DEALLOCATE PREPARE stmt;
    END IF;

    -- 存量数据统一归「知识付费」(app_id=1)
    SET @dml = CONCAT('UPDATE `', tbl, '` SET `app_id` = 1 WHERE `app_id` IS NULL OR `app_id` = 0');
    PREPARE stmt FROM @dml;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

CALL `bxb_app_scope_add_col`('cd_file');
CALL `bxb_app_scope_add_col`('cd_mini_upload');
CALL `bxb_app_scope_add_col`('cd_doc_icon');
CALL `bxb_app_scope_add_col`('cd_sucai_type');
CALL `bxb_app_scope_add_col`('cd_sucai_report_type');
CALL `bxb_app_scope_add_col`('cd_topic_sucai');

DROP PROCEDURE IF EXISTS `bxb_app_scope_add_col`;

-- ------------------------------------------------------------
-- 2. cd_file：去重查询按 (app_id, hash)
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS `bxb_app_scope_add_idx`;
DELIMITER $$
CREATE PROCEDURE `bxb_app_scope_add_idx`(IN tbl VARCHAR(64), IN idx VARCHAR(64), IN cols VARCHAR(255))
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = tbl AND INDEX_NAME = idx
  ) THEN
    SET @ddl = CONCAT('ALTER TABLE `', tbl, '` ADD KEY `', idx, '` (', cols, ')');
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

CALL `bxb_app_scope_add_idx`('cd_file', 'idx_app_hash', '`app_id`,`hash`');

CALL `bxb_app_scope_add_idx`('cd_topic_sucai', 'idx_app_sucai', '`app_id`,`sucai_id`');
CALL `bxb_app_scope_add_idx`('cd_topic_sucai', 'idx_app_topic', '`app_id`,`sucai_topic_id`');

DROP PROCEDURE IF EXISTS `bxb_app_scope_add_idx`;

-- ------------------------------------------------------------
-- 3. cd_topic_sucai：按父表专题回填 app_id（仅回填仍为默认值的行）
-- ------------------------------------------------------------
UPDATE `cd_topic_sucai` ts
JOIN `cd_sucai_topic` t ON ts.`sucai_topic_id` = t.`sucai_topic_id`
SET ts.`app_id` = t.`app_id`
WHERE ts.`app_id` = 1 AND t.`app_id` <> 1;

-- ------------------------------------------------------------
-- 4. 执行后自检
-- ------------------------------------------------------------
SELECT `TABLE_NAME`, `COLUMN_NAME`
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND COLUMN_NAME = 'app_id'
  AND TABLE_NAME IN ('cd_file', 'cd_mini_upload', 'cd_doc_icon', 'cd_sucai_type', 'cd_sucai_report_type', 'cd_topic_sucai')
ORDER BY `TABLE_NAME`;

SELECT COUNT(*) AS `topic_sucai_cross_app`
FROM `cd_topic_sucai` ts
JOIN `cd_sucai_topic` t ON ts.`sucai_topic_id` = t.`sucai_topic_id`
WHERE ts.`app_id` <> t.`app_id`;
