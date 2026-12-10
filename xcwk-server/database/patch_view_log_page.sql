-- ----------------------------------------------------------------------------
-- 补齐浏览日志表（cd_view_log）的页面埋点两列：view_page / user_agent
--
-- 背景：参考源的 cd_view_log 是「页面访问日志」（view_ip/view_page/createtime/
--       tenant_id/view_agent，见 临时文件/参考源探查/tables_clean.md:683-689），
--       资源页在 init() 里就调 addViewLog({view_page:'我的解锁页'})
--       （wxapp/pages/resource/index.js，无 sucai_id）。
--       我们这张表早期按「素材浏览」设计（user_id/sucai_id/ip），
--       ViewLog/add 收到无 sucai_id 的页面埋点直接 return，等于纯 no-op。
--
-- 处理：保留原有素材浏览语义（user_id/sucai_id 不动），另加两列承载页面埋点，
--       两种埋点共用一张表。后台 admin/controller/ViewLog.php 之前用
--       `$row['useragent'] ?? ''` 读一个不存在的键，恒空，本次一并修好。
-- 运行：mysql -u<user> -p <database> < database/patch_view_log_page.sql
-- ----------------------------------------------------------------------------

SET @db := DATABASE();

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_view_log' AND COLUMN_NAME = 'view_page') = 0,
  'ALTER TABLE `cd_view_log` ADD COLUMN `view_page` varchar(250) NOT NULL DEFAULT '''' COMMENT ''页面访问埋点（无 sucai_id 时用）'' AFTER `sucai_id`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_view_log' AND COLUMN_NAME = 'user_agent') = 0,
  'ALTER TABLE `cd_view_log` ADD COLUMN `user_agent` varchar(500) NOT NULL DEFAULT '''' COMMENT ''客户端 UA'' AFTER `view_page`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
