-- ============================================================================
-- 后台左侧菜单图标统一（幂等补丁）
-- 文件：database/20261215-patch-menu-icons.sql
--
-- 背景：
--   左侧菜单由 app/admin/view/common/left.html 渲染，图标取自 cd_node.icon
--   （Base.php:251 `'icon' => $node['icon'] ?: 'bx bx-grid-alt'`）。
--   现状两类问题：
--   1) 内容管理(10) 存 'fa fa-file-text'，但 public/assets/css/icons.min.css 内
--      FontAwesome5 不存在该 class（只有 fa-file-alt），故渲染为空白；
--      系统管理(1)/扩展模型(20) 用 fa-cog/fa-puzzle-piece，与其它组的 Boxicons 混用。
--   2) 大量二级/三级菜单 icon 为空，全部回退成同一方格 'bx bx-grid-alt'，无法区分。
--
-- 原则：
--   - 只改 icon 列；title/val/pid/sortid/status/is_menu/feature_key 一律不动。
--   - 统一到 Boxicons（bx bx-*），全部类名已核对 icons.min.css 实际存在；
--     尺寸/颜色沿用主题 .metismenu i 继承，无需改 CSS。
--   - 按主键 id UPDATE，天然幂等，可重复执行；缺行则跳过（不新增节点）。
--
-- 顺序：
--   必须排在 menu_p4.sql、20261211-patch-cms-menu.sql 之后（后者 ON DUPLICATE
--   会把 id=13/14 的 icon 写成 ''），已登记到 deploy/pull.sh 的 MIGRATE_FILES 末尾。
--
-- 执行：mysql -u<user> -p <database> < database/20261215-patch-menu-icons.sql
-- ============================================================================
SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- 1. 一级分组
--    30/200/300/400/500/600 已是合适的 Boxicons，保持不变。
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-folder-open'    WHERE `id` = 10;   -- 内容管理
UPDATE `cd_node` SET `icon` = 'bx bx-album'          WHERE `id` = 104;  -- 素材专题
UPDATE `cd_node` SET `icon` = 'bx bx-shield-quarter' WHERE `id` = 1;    -- 系统管理
UPDATE `cd_node` SET `icon` = 'bx bx-extension'      WHERE `id` = 20;   -- 扩展模型

-- ----------------------------------------------------------------------------
-- 2. 内容管理(10) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-file'        WHERE `id` = 100;  -- 素材管理（保持原值，显式写回防漂移）
UPDATE `cd_node` SET `icon` = 'bx bx-sitemap'     WHERE `id` = 11;   -- 栏目管理
UPDATE `cd_node` SET `icon` = 'bx bx-news'        WHERE `id` = 12;   -- 文章管理
UPDATE `cd_node` SET `icon` = 'bx bx-box'         WHERE `id` = 13;   -- 碎片管理
UPDATE `cd_node` SET `icon` = 'bx bx-pin'         WHERE `id` = 14;   -- 推荐位管理
UPDATE `cd_node` SET `icon` = 'bx bx-code-alt'   WHERE `id` = 15;   -- 静态页生成（当前 is_menu=0 隐藏）

-- ----------------------------------------------------------------------------
-- 3. 素材管理(100) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-list-ul'       WHERE `id` = 101;  -- 素材列表
UPDATE `cd_node` SET `icon` = 'bx bx-folder'        WHERE `id` = 102;  -- 素材分类
UPDATE `cd_node` SET `icon` = 'bx bx-purchase-tag'  WHERE `id` = 103;  -- 素材类型

-- ----------------------------------------------------------------------------
-- 4. 订单管理(200) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-receipt' WHERE `id` = 201;  -- 素材订单
UPDATE `cd_node` SET `icon` = 'bx bx-layer'   WHERE `id` = 202;  -- 专题订单
UPDATE `cd_node` SET `icon` = 'bx bx-crown'   WHERE `id` = 203;  -- 会员订单
UPDATE `cd_node` SET `icon` = 'bx bx-gift'    WHERE `id` = 204;  -- 积分兑换

-- ----------------------------------------------------------------------------
-- 5. 用户管理(300) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-user-circle'  WHERE `id` = 301;  -- 用户列表
UPDATE `cd_node` SET `icon` = 'bx bx-crown'        WHERE `id` = 302;  -- 会员套餐
UPDATE `cd_node` SET `icon` = 'bx bx-key'          WHERE `id` = 303;  -- 会员卡密
UPDATE `cd_node` SET `icon` = 'bx bx-lock-open'    WHERE `id` = 304;  -- 额度解锁
UPDATE `cd_node` SET `icon` = 'bx bx-trending-up'  WHERE `id` = 305;  -- 升级记录
UPDATE `cd_node` SET `icon` = 'bx bx-bookmark'     WHERE `id` = 306;  -- 用户收藏
UPDATE `cd_node` SET `icon` = 'bx bx-user-plus'    WHERE `id` = 307;  -- 用户关注
UPDATE `cd_node` SET `icon` = 'bx bx-history'      WHERE `id` = 308;  -- 浏览记录
UPDATE `cd_node` SET `icon` = 'bx bx-group'        WHERE `id` = 309;  -- 社群管理

-- ----------------------------------------------------------------------------
-- 6. 分销提现(400) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-wallet'    WHERE `id` = 401;  -- 分润记录
UPDATE `cd_node` SET `icon` = 'bx bx-money'     WHERE `id` = 402;  -- 提现申请
UPDATE `cd_node` SET `icon` = 'bx bx-broadcast' WHERE `id` = 403;  -- 推广申请
UPDATE `cd_node` SET `icon` = 'bx bx-pen'       WHERE `id` = 404;  -- 创作者申请

-- ----------------------------------------------------------------------------
-- 7. 运营管理(500) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-slideshow'   WHERE `id` = 501;  -- 轮播图
UPDATE `cd_node` SET `icon` = 'bx bx-search-alt'  WHERE `id` = 502;  -- 热搜关键词
UPDATE `cd_node` SET `icon` = 'bx bx-file-blank'  WHERE `id` = 503;  -- 文档图标
UPDATE `cd_node` SET `icon` = 'bx bx-flag'        WHERE `id` = 504;  -- 素材举报
UPDATE `cd_node` SET `icon` = 'bx bx-tag'         WHERE `id` = 505;  -- 举报类型
UPDATE `cd_node` SET `icon` = 'bx bx-task'        WHERE `id` = 506;  -- 任务记录
UPDATE `cd_node` SET `icon` = 'bx bx-gift'        WHERE `id` = 507;  -- 邀请助力
UPDATE `cd_node` SET `icon` = 'bx bx-palette'     WHERE `id` = 508;  -- 我的主题
UPDATE `cd_node` SET `icon` = 'bx bx-brush'       WHERE `id` = 509;  -- 自定义样式

-- ----------------------------------------------------------------------------
-- 8. 系统设置(600) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-slider-alt'    WHERE `id` = 601;    -- 基础配置
UPDATE `cd_node` SET `icon` = 'bx bx-mobile-alt'    WHERE `id` = 602;    -- 小程序配置
UPDATE `cd_node` SET `icon` = 'bx bx-layout'        WHERE `id` = 603;    -- 页面模板
UPDATE `cd_node` SET `icon` = 'bx bx-cloud-upload'  WHERE `id` = 604;    -- 上传配置
UPDATE `cd_node` SET `icon` = 'bx bx-folder'        WHERE `id` = 605;    -- 文件库
UPDATE `cd_node` SET `icon` = 'bx bx-folder-plus'   WHERE `id` = 606;    -- 文件分组
UPDATE `cd_node` SET `icon` = 'bx bx-package'       WHERE `id` = 607;    -- 小程序版本
UPDATE `cd_node` SET `icon` = 'bx bx-revision'      WHERE `id` = 608;    -- 系统更新
UPDATE `cd_node` SET `icon` = 'bx bx-buildings'     WHERE `id` = 609;    -- 租户管理
UPDATE `cd_node` SET `icon` = 'bx bx-data'          WHERE `id` = 610;    -- 租户数据
UPDATE `cd_node` SET `icon` = 'bx bx-credit-card'   WHERE `id` = 10201;  -- 应用支付配置

-- ----------------------------------------------------------------------------
-- 9. 系统管理(1) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-user-check'    WHERE `id` = 2;  -- 管理员
UPDATE `cd_node` SET `icon` = 'bx bx-shield-alt-2'  WHERE `id` = 3;  -- 角色管理
UPDATE `cd_node` SET `icon` = 'bx bx-git-branch'    WHERE `id` = 4;  -- 节点管理
UPDATE `cd_node` SET `icon` = 'bx bx-notepad'       WHERE `id` = 5;  -- 操作日志

-- ----------------------------------------------------------------------------
-- 10. 扩展模型(20) 下
-- ----------------------------------------------------------------------------
UPDATE `cd_node` SET `icon` = 'bx bx-cube'        WHERE `id` = 21;  -- 模型管理
UPDATE `cd_node` SET `icon` = 'bx bx-text'        WHERE `id` = 22;  -- 字段管理
UPDATE `cd_node` SET `icon` = 'bx bx-spreadsheet' WHERE `id` = 23;  -- 表单数据

-- ----------------------------------------------------------------------------
-- 11. 自检：可见菜单中仍为空 icon 的数量（期望 0）与当前图标清单
-- ----------------------------------------------------------------------------
SELECT 'empty_icon_visible' AS check_name, COUNT(*) AS cnt
FROM `cd_node` WHERE `status` = 1 AND `is_menu` = 1 AND (`icon` IS NULL OR `icon` = '');

SELECT `id`,`title`,`pid`,`icon`
FROM `cd_node`
WHERE `status` = 1 AND `is_menu` = 1
ORDER BY `pid`,`sortid`,`id`;
