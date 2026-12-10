-- ----------------------------------------------------------------------------
-- 补齐会员套餐（cd_vip）缺失的两列：vip_intro / vip_icon
--
-- 背景：后台「会员管理 - 添加/修改」表单的「扩展信息」页签提交 vip_icon（会员图标）
--       与 vip_intro（会员介绍，wang-editor 富文本）两个字段
--       （app/admin/view/vip/index.html:53/27，public/components/admin/vip/add.js），
--       但 cd_vip 建表时没有这两列，AdminCrud::filterColumns() 会把它们静默丢弃，
--       导致：
--         1. 后台填写的会员介绍保存不了；
--         2. 前端会员页「会员开通说明」区（pages/vip/index.uvue:70-77）永远空白
--            （参考源 wxapp/pages/vip/index.wxml:53 用 u-parse 渲染 selectVip.vip_intro）。
-- 说明：只加列 + 写默认文案，后台可随时改写，重复执行安全。
-- 运行：mysql -u<user> -p <database> < database/patch_vip_intro_icon.sql
-- ----------------------------------------------------------------------------

-- 1) 加列（已存在则跳过，兼容 MySQL 5.7 / 8.0）
SET @db := DATABASE();

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_vip' AND COLUMN_NAME = 'vip_icon') = 0,
  'ALTER TABLE `cd_vip` ADD COLUMN `vip_icon` varchar(255) NOT NULL DEFAULT '''' COMMENT ''会员图标'' AFTER `bonus_score`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_vip' AND COLUMN_NAME = 'vip_intro') = 0,
  'ALTER TABLE `cd_vip` ADD COLUMN `vip_intro` text NULL COMMENT ''会员介绍（富文本）'' AFTER `vip_icon`',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) 为三个默认套餐写入开通说明（仅当为空时，避免覆盖后台已改内容）
UPDATE `cd_vip`
SET `vip_intro` = '<p>1、会员有效期内可免费查看下载平台素材，每日免费额度见「会员权益」；</p><p>2、会员购买付费素材享专属折扣，折扣力度随会员等级提升；</p><p>3、会员到期后权益自动失效，已解锁的素材仍可继续查看；</p><p>4、虚拟商品一经开通不支持退款，请确认后再支付。</p>'
WHERE `level` = 1 AND (`vip_intro` IS NULL OR TRIM(`vip_intro`) = '');

UPDATE `cd_vip`
SET `vip_intro` = '<p>1、会员有效期内可免费查看下载平台素材，每日免费额度见「会员权益」；</p><p>2、会员购买付费素材享专属折扣，折扣力度随会员等级提升；</p><p>3、白银会员额外享有更高的推广分润比例；</p><p>4、虚拟商品一经开通不支持退款，请确认后再支付。</p>'
WHERE `level` = 2 AND (`vip_intro` IS NULL OR TRIM(`vip_intro`) = '');

UPDATE `cd_vip`
SET `vip_intro` = '<p>1、会员有效期内可免费查看下载平台素材，每日免费额度见「会员权益」；</p><p>2、会员购买付费素材享专属折扣，折扣力度随会员等级提升；</p><p>3、黄金会员享有最高推广分润比例与最长有效期；</p><p>4、虚拟商品一经开通不支持退款，请确认后再支付。</p>'
WHERE `level` = 3 AND (`vip_intro` IS NULL OR TRIM(`vip_intro`) = '');
