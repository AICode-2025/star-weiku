-- ----------------------------------------------------------------------------
-- 用户表新增公众号 openid（H5 网页授权登录，D-015，2026-12-16）
-- 只追加列与唯一索引，不改既有列、不改既有数据语义。
-- oa_openid 允许 NULL：MySQL 唯一索引对 NULL 不做重复判定，未走过 H5 授权的
--   存量用户保持 NULL，不会因多行空串冲突（多个 NULL 合法）。
-- 幂等：列/索引不存在才加，可重复执行。
-- 运行：mysql -u<user> -p <database> < database/20261216-patch-user-oa-openid.sql
-- 回退：ALTER TABLE `cd_user` DROP INDEX `uk_oa_openid`, DROP COLUMN `oa_openid`;
-- ----------------------------------------------------------------------------
SET NAMES utf8mb4;
SET @db := DATABASE();

-- 1) 列：oa_openid varchar(64) DEFAULT NULL（放在 openid 之后）
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_user' AND COLUMN_NAME = 'oa_openid') = 0,
  'ALTER TABLE `cd_user` ADD COLUMN `oa_openid` varchar(64) DEFAULT NULL COMMENT ''公众号 openid（H5 网页授权）'' AFTER `openid`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) 唯一索引：NULL 不参与唯一判重，允许多行 NULL
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_user' AND INDEX_NAME = 'uk_oa_openid') = 0,
  'ALTER TABLE `cd_user` ADD UNIQUE KEY `uk_oa_openid` (`oa_openid`)',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 自检：应返回 1 行（IS_NULLABLE=YES、COLUMN_DEFAULT 为 NULL）
SELECT 'cd_user' AS tbl, `COLUMN_NAME`, `IS_NULLABLE`, `COLUMN_DEFAULT`
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_user' AND COLUMN_NAME = 'oa_openid';
