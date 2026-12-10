-- ============================================================
-- 星辰微库 · 多应用后台 B0 回滚（2026-11-21）
-- 范围：仅恢复配置类唯一键（cd_config、cd_miniprogram）。
-- cd_doc_icon 的 uk_ext 不回滚：多应用下 ext 可能已重复，回滚必然失败；
--   若确需回退，先人工清理跨应用重复 ext 再手工重建 uk_ext。
-- 其余对象（新表、app_id 列、索引、cd_node.feature_key）只加不删：
--   保留不影响旧代码运行，删除反而丢数据，按方案第 5 节约定不回滚。
-- 注意：cd_user 唯一键未在 B0 变更，无需在本脚本处理。
-- 幂等：可重复执行。
-- ============================================================
SET NAMES utf8mb4;

-- cd_config：恢复 (name, tenant_id)
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_config' AND INDEX_NAME = 'uk_name_app') > 0,
  'ALTER TABLE `cd_config` DROP INDEX `uk_name_app`',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_config' AND INDEX_NAME = 'uk_name_tenant') = 0,
  'ALTER TABLE `cd_config` ADD UNIQUE KEY `uk_name_tenant` (`name`,`tenant_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- cd_miniprogram：恢复 (name, tenant_id)
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_miniprogram' AND INDEX_NAME = 'uk_name_app') > 0,
  'ALTER TABLE `cd_miniprogram` DROP INDEX `uk_name_app`',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_miniprogram' AND INDEX_NAME = 'uk_name_tenant') = 0,
  'ALTER TABLE `cd_miniprogram` ADD UNIQUE KEY `uk_name_tenant` (`name`,`tenant_id`)',
  'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
