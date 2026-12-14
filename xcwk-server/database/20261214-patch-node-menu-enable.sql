-- ============================================================================
-- 阶段 2.3 节点管理正式放出（只改 cd_node 一行的 status）
-- 文件：database/20261214-patch-node-menu-enable.sql
--
-- 背景：menu_p4.sql 以 INSERT IGNORE 补入 id=4「节点管理」时 status=0（隐藏），
--       此前是「先关掉、需要时人工开」。本次把节点管理作为正式菜单放出。
--
-- 启停覆盖策略（重要）：
--   cd_node 无 update_time / 操作人列，cd_log 也不记录节点变更，因此无法从数据层
--   判断「运营是否手工改过 status」。这里取保守指纹写法：只有整行仍是 menu_p4
--   默认形态（id/title/val/pid/is_menu 一致）且 status 仍为 0 时才置 1，
--   已经开启过的行不会再被本文件动到（重复执行 0 行命中）。
--   代价：若运营此前仅手工关掉过 status（唯一个不可辨识的差异），本文件会把
--   它重新打开一次。因此本文件只用于本地库一次性执行，不加入 deploy/pull.sh
--   的 MIGRATE_FILES，部署时不会重放，也不影响线上启停。
--
-- 执行：mysql -u<user> -p <database> < database/20261214-patch-node-menu-enable.sql
-- ============================================================================
SET NAMES utf8mb4;

UPDATE `cd_node`
SET `status` = 1
WHERE `id` = 4
  AND `status` = 0
  AND `title` = '节点管理'
  AND `val` = 'admin/Node/index'
  AND `pid` = 1
  AND `is_menu` = 1;

-- 自检（期望 status=1）
SELECT `id`, `title`, `val`, `pid`, `sortid`, `status`, `is_menu`, `feature_key`
FROM `cd_node`
WHERE `id` = 4;
