-- ============================================================================
-- 阶段 1.2 菜单收编（只改 cd_node 的 title/val/pid/sortid/is_menu/feature_key）
-- 文件：database/20261214-patch-menu-stage1-2.sql
--
-- 目标结构（一级组 8 个，菜单渲染最深 3 层）：
--   数据总览(30) / 内容管理(10, cms) / 素材专题(104, sucai) / 订单管理(200)
--   用户管理(300) / 分销提现(400) / 运营管理(500) / 系统管理(1) / 系统设置(600)
--   内容管理(10) 下挂：素材管理(100) → 素材列表/分类/类型；栏目/文章/碎片/推荐位；
--     静态页生成(15) 本期只保留授权节点，is_menu=0 隐藏入口（CMS 站群本期不发布）。
--   扩展模型(20) 降入系统设置(600) 下，作为第三层。
--
-- 幂等与安全约定：
--   1. 全部按固定 id 更新，重复执行结果一致；不新增/删除节点，不改表结构。
--   2. 任何语句都不写 status，避免覆盖运营手工的启停状态。
--   3. 不修改 cd_access；本库 cd_access 为空，超管（role_id=1）不走授权校验。
--      注意：当前代码授权键实际取 val（role/update.js:29 node-key="access"、
--      Base.php:296 in_array(val, access)），与「按 id 授权」的表述不一致。
--      若线上已有非超管角色且 cd_access 存过容器键 '#'，需要单独把 '#' 映射为
--      下方 9 个新容器键后再删除 '#'，本次不在 SQL 内自动执行（避免越出「只改
--      cd_node」范围）。
--   4. menu_p4.sql 每次部署都会先执行，本文件应排在其之后；menu_p4 对 id=30 的
--      upsert 只会把 sortid 写成 0（与本文件一致），其余 100-600 为 INSERT IGNORE，
--      不会覆盖本文件改过的 pid/sortid/val。
--
-- 执行：mysql -u<user> -p <database> < database/20261214-patch-menu-stage1-2.sql
-- ============================================================================
SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- 1. 容器键唯一化
--    授权树 node-key 取 val，原库有 4 组重复：'#'×6、Adminuser×2、Cms.Catagory×2、
--    Extend×2。容器统一改为 '#<模块>' 形式（非路由），重复归零。
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `val` = '#admin'  WHERE `id` = 1;    -- 系统管理（原与 id=2 管理员重复）
UPDATE `cd_node` SET `val` = '#cms'    WHERE `id` = 10;   -- 内容管理（原与 id=11 栏目管理重复）
UPDATE `cd_node` SET `val` = '#extend' WHERE `id` = 20;   -- 扩展模型（原与 id=21 模型管理重复）
UPDATE `cd_node` SET `val` = '#sucai'  WHERE `id` = 100;  -- 素材管理（原为 '#'）
UPDATE `cd_node` SET `val` = '#order'  WHERE `id` = 200;  -- 订单管理（原为 '#'）
UPDATE `cd_node` SET `val` = '#user'   WHERE `id` = 300;  -- 用户管理（原为 '#'）
UPDATE `cd_node` SET `val` = '#dist'   WHERE `id` = 400;  -- 分销提现（原为 '#'）
UPDATE `cd_node` SET `val` = '#ops'    WHERE `id` = 500;  -- 运营管理（原为 '#'）
UPDATE `cd_node` SET `val` = '#system' WHERE `id` = 600;  -- 系统设置（原为 '#'）

-- ----------------------------------------------------------------------------
-- 2. 内容管理（CMS 一级容器）：feature_key=cms，素材分组 + CMS 现有项
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `feature_key` = 'cms' WHERE `id` = 10;
UPDATE `cd_node` SET `pid` = 10, `sortid` = 1 WHERE `id` = 100;  -- 素材分组（素材列表/分类/类型）
UPDATE `cd_node` SET `pid` = 10, `sortid` = 2 WHERE `id` = 11;   -- 栏目管理
UPDATE `cd_node` SET `pid` = 10, `sortid` = 3 WHERE `id` = 12;   -- 文章管理
UPDATE `cd_node` SET `pid` = 10, `sortid` = 4 WHERE `id` = 13;   -- 碎片管理
UPDATE `cd_node` SET `pid` = 10, `sortid` = 5 WHERE `id` = 14;   -- 推荐位管理
UPDATE `cd_node` SET `pid` = 10, `sortid` = 6 WHERE `id` = 15;   -- 静态页生成
-- CMS 站群本期不发布：入口隐藏，保留授权节点（不动 status，不覆盖运营启停）
UPDATE `cd_node` SET `is_menu` = 0 WHERE `id` = 15;

-- ----------------------------------------------------------------------------
-- 3. 专题提为一级（feature_key 仍为 sucai；本期只绑素材，不加多态表）
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `pid` = 0, `sortid` = 2, `feature_key` = 'sucai' WHERE `id` = 104;

-- ----------------------------------------------------------------------------
-- 4. 扩展模型降入系统设置（一级组 9 → 8）
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `pid` = 600, `sortid` = 11 WHERE `id` = 20;

-- ----------------------------------------------------------------------------
-- 5. 一级 sortid 重排（解决 menu_p4 的 0-6 与 schema 的 1/2/3 撞车）
--    不改 id；数据总览为叶子节点，其余 8 个为一级组。
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `sortid` = 0 WHERE `id` = 30;   -- 数据总览
UPDATE `cd_node` SET `sortid` = 1 WHERE `id` = 10;   -- 内容管理
UPDATE `cd_node` SET `sortid` = 2 WHERE `id` = 104;  -- 素材专题
UPDATE `cd_node` SET `sortid` = 3 WHERE `id` = 200;  -- 订单管理
UPDATE `cd_node` SET `sortid` = 4 WHERE `id` = 300;  -- 用户管理
UPDATE `cd_node` SET `sortid` = 5 WHERE `id` = 400;  -- 分销提现
UPDATE `cd_node` SET `sortid` = 6 WHERE `id` = 500;  -- 运营管理
UPDATE `cd_node` SET `sortid` = 7 WHERE `id` = 1;    -- 系统管理
UPDATE `cd_node` SET `sortid` = 8 WHERE `id` = 600;  -- 系统设置

-- ----------------------------------------------------------------------------
-- 6. 自检（执行后人工核对输出）
-- ----------------------------------------------------------------------------
-- 重复 val 数（期望 0）
SELECT 'dup_val' AS check_name, COUNT(*) AS cnt
FROM (SELECT `val` FROM `cd_node` GROUP BY `val` HAVING COUNT(*) > 1) t;

-- 一级组数（pid=0 且存在子节点的容器；期望 8）
SELECT 'top_level_groups' AS check_name, COUNT(*) AS cnt
FROM `cd_node` p
WHERE p.`pid` = 0
  AND EXISTS (SELECT 1 FROM `cd_node` c WHERE c.`pid` = p.`id`);

-- 一级节点与关键子节点（核对层级/排序/显示）
SELECT `id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`feature_key`
FROM `cd_node`
WHERE `id` IN (1,10,20,30,100,104,200,300,400,500,600,11,12,13,14,15,21,22,23)
ORDER BY `pid`,`sortid`,`id`;
