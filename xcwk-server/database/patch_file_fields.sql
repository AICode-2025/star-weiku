-- ----------------------------------------------------------------------------
-- 补齐文件库表 cd_file 的 filename / file_cat_id 字段
--
-- 背景：后台「文件库」视图按 filename 展示、按 file_cat_id 分组与移动，
--       但当前 cd_file 只有 file_id / filepath / hash / create_time(/app_id)。
-- 说明：幂等脚本，可重复执行；代码在补丁未执行时会自动降级，不报错。
-- 运行：mysql -u<user> -p <database> < database/patch_file_fields.sql
-- ----------------------------------------------------------------------------

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_file' AND COLUMN_NAME = 'filename') = 0,
  'ALTER TABLE `cd_file` ADD COLUMN `filename` varchar(255) NOT NULL DEFAULT '''' COMMENT ''文件名称''',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_file' AND COLUMN_NAME = 'file_cat_id') = 0,
  'ALTER TABLE `cd_file` ADD COLUMN `file_cat_id` int unsigned NOT NULL DEFAULT 0 COMMENT ''分组ID'', ADD KEY `idx_file_cat` (`file_cat_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
