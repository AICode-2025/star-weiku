-- ============================================================
-- 星辰微库 · 提现打款闭环补丁（独立迁移脚本，勿并入 schema.sql）
-- 内容：
--   1. cd_withdraw_apply 增加转账状态字段（幂等）
--   2. cd_config 增加创作者分成比例 author_distri_per（默认 0.70）
-- 说明：只加列/加配置，可重复执行。
-- ============================================================
SET NAMES utf8mb4;

DROP PROCEDURE IF EXISTS `bxb_patch_withdraw_transfer`;
DELIMITER $$
CREATE PROCEDURE `bxb_patch_withdraw_transfer`()
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_withdraw_apply' AND COLUMN_NAME = 'transfer_status'
  ) THEN
    ALTER TABLE `cd_withdraw_apply`
      ADD COLUMN `transfer_status` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0未发起 1打款中 2成功 3失败',
      ADD KEY `idx_transfer_status` (`transfer_status`);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_withdraw_apply' AND COLUMN_NAME = 'transfer_no'
  ) THEN
    ALTER TABLE `cd_withdraw_apply`
      ADD COLUMN `transfer_no` varchar(64) NOT NULL DEFAULT '' COMMENT '微信转账单号';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_withdraw_apply' AND COLUMN_NAME = 'transfer_error'
  ) THEN
    ALTER TABLE `cd_withdraw_apply`
      ADD COLUMN `transfer_error` varchar(255) NOT NULL DEFAULT '' COMMENT '最近一次打款失败原因';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_withdraw_apply' AND COLUMN_NAME = 'transfer_time'
  ) THEN
    ALTER TABLE `cd_withdraw_apply`
      ADD COLUMN `transfer_time` int unsigned NOT NULL DEFAULT 0 COMMENT '打款成功时间';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_withdraw_apply' AND COLUMN_NAME = 'transfer_attempts'
  ) THEN
    ALTER TABLE `cd_withdraw_apply`
      ADD COLUMN `transfer_attempts` smallint unsigned NOT NULL DEFAULT 0 COMMENT '打款尝试次数';
  END IF;
END$$
DELIMITER ;

CALL `bxb_patch_withdraw_transfer`();
DROP PROCEDURE IF EXISTS `bxb_patch_withdraw_transfer`;

-- 创作者分成比例（默认 0.70，保持历史数据行为）
INSERT IGNORE INTO `cd_config` (`name`, `data`, `tenant_id`) VALUES ('author_distri_per', '0.70', 1);

-- 执行后自检：应返回 1 行配置、5 个转账字段
SELECT `name`, `data` FROM `cd_config` WHERE `name` = 'author_distri_per';
SELECT `COLUMN_NAME`, `COLUMN_DEFAULT`, `COLUMN_COMMENT`
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cd_withdraw_apply'
  AND `COLUMN_NAME` IN ('transfer_status','transfer_no','transfer_error','transfer_time','transfer_attempts')
ORDER BY `ORDINAL_POSITION`;
