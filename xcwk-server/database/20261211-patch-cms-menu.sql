-- ============================================================================
-- CMS 后台菜单补齐（幂等补丁，默认不自动执行）
-- 文件：database/20261211-patch-cms-menu.sql
--
-- 背景：
--   schema.sql 已初始化「内容管理(10) / 栏目管理(11) / 文章管理(12)」，
--   但碎片管理、推荐位管理没有 cd_node 节点，后台左侧菜单无入口。
--
-- id 规划（参照现有 cd_node 层级，避免冲突）：
--   - 父级沿用 内容管理 id=10（pid=0，sortid=2）
--   - 新增菜单 碎片管理 id=13、推荐位管理 id=14；
--     13/14 未在任何现有补丁中使用，故不会被 menu_p4.sql 清理
--     （p4 自 2026-12-14 起只按精确 id 集清理旧占位 40-52，已不再做 id 区间删除）。
--   - 操作节点使用 10205+ 段，避开 menu_p4.sql 已占用的 10001~10204。
--
-- 幂等性：
--   - 10/11/12 用 INSERT IGNORE，已存在则保持原样，不覆盖线上菜单。
--   - 13/14 与操作节点用 ON DUPLICATE KEY UPDATE，可重复执行。
--   - 若线上 cd_node 的 13/14 已被其它菜单占用，请先改成本补丁中的 id 再执行。
--
-- 执行：mysql -u<user> -p <database> < database/20261211-patch-cms-menu.sql
-- ============================================================================
SET NAMES utf8mb4;

-- 1) 兜底：确保父级/既有节点存在（已存在则跳过，不覆盖）
INSERT IGNORE INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`) VALUES
(10,'内容管理','admin/Cms.Catagory/index',0,2,1,1,'fa fa-file-text'),
(11,'栏目管理','admin/Cms.Catagory/index',10,1,1,1,''),
(12,'文章管理','admin/Cms.Content/index',10,2,1,1,'');

-- 2) 新增菜单入口：碎片管理、推荐位管理
INSERT INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`) VALUES
(13,'碎片管理','admin/Cms.Frament/index',10,3,1,1,''),
(14,'推荐位管理','admin/Cms.Position/index',10,4,1,1,'')
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`), `val`=VALUES(`val`), `pid`=VALUES(`pid`),
  `sortid`=VALUES(`sortid`), `status`=VALUES(`status`),
  `is_menu`=VALUES(`is_menu`), `icon`=VALUES(`icon`);

-- 3) 操作节点（is_menu=0，仅供非超管角色在「角色管理」中授权）
INSERT INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`) VALUES
(10205,'文章添加','admin/Cms.Content/add',12,0,1,0,''),
(10206,'文章修改','admin/Cms.Content/update',12,0,1,0,''),
(10207,'文章删除','admin/Cms.Content/delete',12,0,1,0,''),
(10208,'文章排序状态','admin/Cms.Content/updateExt',12,0,1,0,''),
(10209,'文章设置推荐位','admin/Cms.Content/setPosition',12,0,1,0,''),
(10210,'栏目添加','admin/Cms.Catagory/add',11,0,1,0,''),
(10211,'栏目修改','admin/Cms.Catagory/update',11,0,1,0,''),
(10212,'栏目删除','admin/Cms.Catagory/delete',11,0,1,0,''),
(10213,'碎片添加','admin/Cms.Frament/add',13,0,1,0,''),
(10214,'碎片修改','admin/Cms.Frament/update',13,0,1,0,''),
(10215,'碎片删除','admin/Cms.Frament/delete',13,0,1,0,''),
(10216,'推荐位添加','admin/Cms.Position/add',14,0,1,0,''),
(10217,'推荐位修改','admin/Cms.Position/update',14,0,1,0,''),
(10218,'推荐位删除','admin/Cms.Position/delete',14,0,1,0,'')
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`), `val`=VALUES(`val`), `pid`=VALUES(`pid`),
  `status`=VALUES(`status`), `is_menu`=VALUES(`is_menu`);

-- 4) 自检：查看 CMS 节点
SELECT `id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`
FROM `cd_node`
WHERE `val` LIKE 'admin/Cms.%'
ORDER BY `pid`,`sortid`,`id`;
