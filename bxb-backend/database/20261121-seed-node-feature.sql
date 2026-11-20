-- ============================================================================
-- 多应用后台二开 · 菜单功能键回填（B1 补丁，幂等）
-- 文件：database/20261121-seed-node-feature.sql
--
-- 作用：按 app/admin/config/feature.php 的模块映射，给 cd_node 现有菜单节点回填
--       feature_key；空串表示「全局通用」，任何应用都显示。
--
-- 规则：
--   1. 只写业务模块（sucai/order/vip/score/rebate/spread/author/withdraw/task/report/cms）。
--   2. 系统与通用节点（系统管理/系统设置/数据总览/内容管理/扩展模型、小程序密钥、
--      支付配置、上传配置等）保持空串，不参与应用开关过滤。
--   3. 素材管理、订单管理两个一级分类（val='#'）全部子节点同属一个模块，
--      同步写入 feature_key，避免应用关闭该模块后留下空分类。
--   4. 已写入相同值的行不再更新，重复执行结果一致。
--   5. 新增业务模块时：先登记 feature.php，再在本文件补一组 UPDATE。
-- ============================================================================

-- 素材 / 内容
UPDATE `cd_node` SET `feature_key` = 'sucai'
WHERE `feature_key` <> 'sucai'
  AND `val` REGEXP '^admin/(Sucai|SucaiCat|SucaiType|SucaiTopic|TopicSucai)/';
UPDATE `cd_node` SET `feature_key` = 'sucai'
WHERE `feature_key` <> 'sucai' AND (`id` = 100 OR `title` = '素材管理');

-- 订单
UPDATE `cd_node` SET `feature_key` = 'order'
WHERE `feature_key` <> 'order'
  AND `val` REGEXP '^admin/(SucaiOrder|TopicOrder|VipOrder|ScoreOrder)/';
UPDATE `cd_node` SET `feature_key` = 'order'
WHERE `feature_key` <> 'order' AND (`id` = 200 OR `title` = '订单管理');

-- 会员
UPDATE `cd_node` SET `feature_key` = 'vip'
WHERE `feature_key` <> 'vip'
  AND `val` REGEXP '^admin/(Vip|VipCard|VipUnlock)/';

-- 积分 / 充值
UPDATE `cd_node` SET `feature_key` = 'score'
WHERE `feature_key` <> 'score'
  AND `val` REGEXP '^admin/(ScoreRecord|Member)/';

-- 分润
UPDATE `cd_node` SET `feature_key` = 'rebate'
WHERE `feature_key` <> 'rebate' AND `val` REGEXP '^admin/RebateRecord/';

-- 推广
UPDATE `cd_node` SET `feature_key` = 'spread'
WHERE `feature_key` <> 'spread'
  AND `val` REGEXP '^admin/(SpreadApply|InviteRecord)/';

-- 创作者申请
UPDATE `cd_node` SET `feature_key` = 'author'
WHERE `feature_key` <> 'author' AND `val` REGEXP '^admin/AuthorApply/';

-- 提现（psy 保留该模块，节点挂键后仍显示）
UPDATE `cd_node` SET `feature_key` = 'withdraw'
WHERE `feature_key` <> 'withdraw' AND `val` REGEXP '^admin/WithdrawApply/';

-- 任务 / 订阅
UPDATE `cd_node` SET `feature_key` = 'task'
WHERE `feature_key` <> 'task' AND `val` REGEXP '^admin/(TaskRecord|Subscribe)/';

-- 举报
UPDATE `cd_node` SET `feature_key` = 'report'
WHERE `feature_key` <> 'report'
  AND `val` REGEXP '^admin/(SucaiReport|SucaiReportType)/';

-- 站点内容与样式
UPDATE `cd_node` SET `feature_key` = 'cms'
WHERE `feature_key` <> 'cms'
  AND `val` REGEXP '^admin/(Swiper|HotKeyword|MyStyle|CustomStyle|Template|SocialGroup)/';

-- ----------------------------------------------------------------------------
-- 自检：各功能键节点数（含 is_menu=0 的操作节点）
-- ----------------------------------------------------------------------------
SELECT IF(`feature_key` = '', '(通用)', `feature_key`) AS feature_key,
       COUNT(*) AS total,
       SUM(`is_menu` = 1 AND `status` = 1) AS menu_nodes
FROM `cd_node`
GROUP BY `feature_key`
ORDER BY `feature_key`;
