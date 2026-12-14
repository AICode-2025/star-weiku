-- ----------------------------------------------------------------------------
-- CMS 发布状态显性化（阶段 2.2，2026-12-14）
-- 只追加列，不改既有列、不改既有列语义；不触发静态化。
-- 注意：本补丁不加入 deploy/pull.sh 迁移清单（本期不上线 CMS 站群）。
-- 执行前必须先备份 cd_content / cd_catagory。
-- 运行：mysql -u<user> -p <database> < database/20261214-patch-cms-publish-status.sql
-- ----------------------------------------------------------------------------

ALTER TABLE `cd_content`
  ADD COLUMN `update_time` int DEFAULT NULL COMMENT '内容最后修改时间（发布状态判定用）' AFTER `create_time`;

ALTER TABLE `cd_catagory`
  ADD COLUMN `gen_time` int DEFAULT NULL COMMENT '静态页最后生成时间' AFTER `module_id`,
  ADD COLUMN `gen_status` tinyint NOT NULL DEFAULT 0 COMMENT '生成状态：0待生成 1已生成' AFTER `gen_time`;

-- ----------------------------------------------------------------------------
-- 回退语句（仅在需要撤销本次补丁时手动执行）：
-- ALTER TABLE `cd_content` DROP COLUMN `update_time`;
-- ALTER TABLE `cd_catagory` DROP COLUMN `gen_status`, DROP COLUMN `gen_time`;
-- ----------------------------------------------------------------------------
