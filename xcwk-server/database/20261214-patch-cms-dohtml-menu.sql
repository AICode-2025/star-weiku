-- ----------------------------------------------------------------------------
-- 补 CMS「静态页生成」菜单节点（幂等）
--
-- 背景：Cms\DoHtml 有完整实现（index/doIndex/doList/doView），但 cd_node 里没有
--       任何指向 admin/Cms.DoHtml 的节点，后台左侧菜单点不到，功能等于不可达。
--       同目录 20261211-patch-cms-menu.sql 只补了碎片(13)/推荐位(14)，未覆盖本项。
--
-- id 规划：
--   - 菜单节点 15，挂在「内容管理(10)」下，排序 5；
--   - 操作节点 10219~10221（10205~10218 已被 20261211-patch-cms-menu.sql 占用）。
--   - menu_p4.sql 自 2026-12-14 起只按精确 id 集 40-52 清理，不再做区间删除，
--     因此 15 / 10219-10221 不会被部署流程删掉。
--
-- 运行：mysql -u<user> -p <database> < database/20261214-patch-cms-dohtml-menu.sql
-- ----------------------------------------------------------------------------
SET NAMES utf8mb4;

INSERT INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`) VALUES
(15,'静态页生成','admin/Cms.DoHtml/index',10,5,1,1,'')
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`), `val`=VALUES(`val`), `pid`=VALUES(`pid`),
  `sortid`=VALUES(`sortid`), `status`=VALUES(`status`), `is_menu`=VALUES(`is_menu`);

INSERT INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`) VALUES
(10219,'生成首页','admin/Cms.DoHtml/doIndex',15,0,1,0,''),
(10220,'生成列表页','admin/Cms.DoHtml/doList',15,0,1,0,''),
(10221,'生成详情页','admin/Cms.DoHtml/doView',15,0,1,0,'')
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`), `val`=VALUES(`val`), `pid`=VALUES(`pid`),
  `status`=VALUES(`status`), `is_menu`=VALUES(`is_menu`);

SELECT `id`,`title`,`val`,`pid`,`is_menu` FROM `cd_node`
WHERE `id` IN (15,10219,10220,10221) ORDER BY `id`;
