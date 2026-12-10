-- ============================================================
-- 星辰微库 · 多应用地基补丁（独立迁移脚本，勿并入 schema.sql）
-- 内容：
--   1. 新建 cd_app 应用表并初始化「知识付费 / 心理测评」
--   2. 业务表幂等增加 app_id（默认 1）与 idx_app 索引
--   3. 历史数据回填到「知识付费」(app_id=1)
-- 说明：只加列/加索引，不删除 tenant_id；可重复执行。
-- ============================================================
SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- 1. 应用注册表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cd_app` (
  `app_id`      int unsigned NOT NULL AUTO_INCREMENT COMMENT '应用ID',
  `app_code`    varchar(32)  NOT NULL DEFAULT '' COMMENT '应用编码：kb=知识付费 psy=心理测评',
  `name`        varchar(64)  NOT NULL DEFAULT '' COMMENT '应用名称',
  `tenant_id`   int unsigned NOT NULL DEFAULT 1  COMMENT '所属经营主体',
  `status`      tinyint(1)   NOT NULL DEFAULT 1  COMMENT '1启用 0停用',
  `remark`      varchar(255) NOT NULL DEFAULT '' COMMENT '备注',
  `create_time` int unsigned NOT NULL DEFAULT 0,
  `update_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`app_id`),
  UNIQUE KEY `uk_app_code` (`app_code`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应用（小程序/产品线）注册表';

INSERT INTO `cd_app` (`app_id`, `app_code`, `name`, `tenant_id`, `status`, `create_time`, `update_time`)
VALUES
  (1, 'kb',  '知识付费', 1, 1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP()),
  (2, 'psy', '心理测评', 1, 1, UNIX_TIMESTAMP(), UNIX_TIMESTAMP())
ON DUPLICATE KEY UPDATE
  `name`        = VALUES(`name`),
  `tenant_id`   = VALUES(`tenant_id`),
  `status`      = VALUES(`status`),
  `update_time` = VALUES(`update_time`);

-- ------------------------------------------------------------
-- 2. 业务表补 app_id（幂等）
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS `bxb_patch_app_id`;
DELIMITER $$
CREATE PROCEDURE `bxb_patch_app_id`(IN tbl VARCHAR(64))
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

    -- 历史数据统一回填到「知识付费」
    SET @dml = CONCAT('UPDATE `', tbl, '` SET `app_id` = 1 WHERE `app_id` IS NULL OR `app_id` = 0');
    PREPARE stmt FROM @dml;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

CALL `bxb_patch_app_id`('cd_user');
CALL `bxb_patch_app_id`('cd_sucai');
CALL `bxb_patch_app_id`('cd_sucai_cat');
CALL `bxb_patch_app_id`('cd_sucai_topic');
CALL `bxb_patch_app_id`('cd_sucai_order');
CALL `bxb_patch_app_id`('cd_topic_order');
CALL `bxb_patch_app_id`('cd_vip');
CALL `bxb_patch_app_id`('cd_vip_card');
CALL `bxb_patch_app_id`('cd_vip_order');
CALL `bxb_patch_app_id`('cd_vip_unlock');
CALL `bxb_patch_app_id`('cd_score_order');
CALL `bxb_patch_app_id`('cd_score_record');
CALL `bxb_patch_app_id`('cd_rebate_record');
CALL `bxb_patch_app_id`('cd_withdraw_apply');
CALL `bxb_patch_app_id`('cd_invite_record');
CALL `bxb_patch_app_id`('cd_task_record');
CALL `bxb_patch_app_id`('cd_user_upgrade');
CALL `bxb_patch_app_id`('cd_subscribe');
CALL `bxb_patch_app_id`('cd_user_fav');
CALL `bxb_patch_app_id`('cd_view_log');
CALL `bxb_patch_app_id`('cd_hot_keyword');
CALL `bxb_patch_app_id`('cd_my_style');
CALL `bxb_patch_app_id`('cd_swiper');
CALL `bxb_patch_app_id`('cd_author_apply');
CALL `bxb_patch_app_id`('cd_spread_apply');
CALL `bxb_patch_app_id`('cd_sucai_report');
CALL `bxb_patch_app_id`('cd_social_group');
CALL `bxb_patch_app_id`('cd_log');
CALL `bxb_patch_app_id`('cd_config');
CALL `bxb_patch_app_id`('cd_miniprogram');

DROP PROCEDURE IF EXISTS `bxb_patch_app_id`;

-- 执行后自检：应返回 2 行应用、30 张表带 app_id
SELECT `app_id`, `app_code`, `name`, `status` FROM `cd_app` ORDER BY `app_id`;
