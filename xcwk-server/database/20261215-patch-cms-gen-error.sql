-- ----------------------------------------------------------------------------
-- CMS 静态页自动生成：失败原因（2026-12-15）
-- 只追加列，不改既有列、不改既有列语义。
-- 幂等：ALTER 前查 information_schema.COLUMNS，列已存在则执行 DO 0，可重复执行。
-- 说明：gen_error 为空表示无失败；非空表示最近一次自动生成失败原因，
--       失败不回滚内容保存，仅把栏目 gen_status 置 0 并记录原因。
-- 运行：mysql -u<user> -p <database> < database/20261215-patch-cms-gen-error.sql
-- ----------------------------------------------------------------------------
SET NAMES utf8mb4;
SET @db := DATABASE();

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_catagory' AND COLUMN_NAME = 'gen_error') = 0,
  'ALTER TABLE `cd_catagory` ADD COLUMN `gen_error` varchar(255) NOT NULL DEFAULT '''' COMMENT ''静态页生成失败原因（空=无失败）'' AFTER `gen_status`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 自检：应为 1 行
SELECT 'cd_catagory' AS tbl, `COLUMN_NAME` FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_catagory' AND COLUMN_NAME = 'gen_error';

-- ----------------------------------------------------------------------------
-- 回退语句（仅在需要撤销本次补丁时手动执行）：
-- ALTER TABLE `cd_catagory` DROP COLUMN `gen_error`;
-- ----------------------------------------------------------------------------
