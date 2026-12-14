-- ----------------------------------------------------------------------------
-- CMS 发布状态显性化（阶段 2.2，2026-12-14）
-- 只追加列，不改既有列、不改既有列语义；不触发静态化。
-- 幂等：ALTER 前查 information_schema.COLUMNS，列已存在则执行 DO 0，可重复执行。
-- 执行前必须先备份 cd_content / cd_catagory。
-- 运行：mysql -u<user> -p <database> < database/20261214-patch-cms-publish-status.sql
-- ----------------------------------------------------------------------------
SET NAMES utf8mb4;
SET @db := DATABASE();

-- 1) cd_content.update_time：内容最后修改时间（发布状态判定用）
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_content' AND COLUMN_NAME = 'update_time') = 0,
  'ALTER TABLE `cd_content` ADD COLUMN `update_time` int DEFAULT NULL COMMENT ''内容最后修改时间（发布状态判定用）'' AFTER `create_time`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) cd_catagory.gen_time：静态页最后生成时间
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_catagory' AND COLUMN_NAME = 'gen_time') = 0,
  'ALTER TABLE `cd_catagory` ADD COLUMN `gen_time` int DEFAULT NULL COMMENT ''静态页最后生成时间'' AFTER `module_id`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 3) cd_catagory.gen_status：生成状态（0待生成 1已生成）
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_catagory' AND COLUMN_NAME = 'gen_status') = 0,
  'ALTER TABLE `cd_catagory` ADD COLUMN `gen_status` tinyint NOT NULL DEFAULT 0 COMMENT ''生成状态：0待生成 1已生成'' AFTER `gen_time`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 自检：应为 3 行（update_time / gen_time / gen_status）
SELECT 'cd_content' AS tbl, `COLUMN_NAME` FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_content' AND COLUMN_NAME = 'update_time'
UNION ALL
SELECT 'cd_catagory', `COLUMN_NAME` FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_catagory' AND COLUMN_NAME IN ('gen_time','gen_status');

-- ----------------------------------------------------------------------------
-- 回退语句（仅在需要撤销本次补丁时手动执行）：
-- ALTER TABLE `cd_content` DROP COLUMN `update_time`;
-- ALTER TABLE `cd_catagory` DROP COLUMN `gen_status`, DROP COLUMN `gen_time`;
-- ----------------------------------------------------------------------------
