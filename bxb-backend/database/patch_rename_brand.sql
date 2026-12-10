-- ----------------------------------------------------------------------------
-- 站点品牌更名补丁：变现宝 → 星辰微库（仅显示名，幂等，可重复执行）
--
-- 范围：
--   1. cd_config.site_title / copyright
--   2. cd_miniprogram 中面向用户展示的站点名、昵称前缀、简介、海报与协议文案
--
-- 原则：
--   - 只在当前值「仍包含旧品牌词」时替换，且只替换品牌词本身，不整段覆盖；
--   - 后台已自定义成其它内容的行不会被改动，可安全重复执行。
--
-- 执行：
--   mysql -u<user> -p --default-character-set=utf8mb4 <database> < database/patch_rename_brand.sql
--
-- 回滚（执行前先备份，见文末）：
--   用备份表中的 data 逐行还原，或手工改回「变现宝」。
-- ----------------------------------------------------------------------------
SET NAMES utf8mb4;

-- 1) 站点名称 / 版权：只替换品牌词，保留年份等自定义内容
UPDATE `cd_config`
   SET `data` = REPLACE(`data`, '变现宝', '星辰微库')
 WHERE `name` IN ('site_title', 'copyright')
   AND `data` LIKE '%变现宝%';

-- 2) 小程序展示文案：只替换品牌词，不覆盖后台自定义内容
UPDATE `cd_miniprogram`
   SET `data` = REPLACE(`data`, '变现宝', '星辰微库')
 WHERE `name` IN (
        'app_name',
        'pre_nickname',
        'mini_intro',
        'poster_desc',
        'disclaimers',
        'copyright',
        'author_income_intro',
        'author_protocol'
       )
   AND `data` LIKE '%变现宝%';

-- 3) 执行后自检：应为空（仍含旧品牌词的可见配置）
SELECT 'cd_config' AS `table`, `name`, `data`
  FROM `cd_config`
 WHERE `name` IN ('site_title', 'copyright') AND `data` LIKE '%变现宝%'
UNION ALL
SELECT 'cd_miniprogram' AS `table`, `name`, `data`
  FROM `cd_miniprogram`
 WHERE `name` IN (
        'app_name', 'pre_nickname', 'mini_intro', 'poster_desc',
        'disclaimers', 'copyright', 'author_income_intro', 'author_protocol'
       )
   AND `data` LIKE '%变现宝%';

-- ----------------------------------------------------------------------------
-- 备份 / 回滚（在业务库中手动执行，按需改日期后缀）
-- ----------------------------------------------------------------------------
-- CREATE TABLE `cd_config_bak_20261210` AS
--   SELECT * FROM `cd_config` WHERE `name` IN ('site_title', 'copyright');
-- CREATE TABLE `cd_miniprogram_bak_20261210` AS
--   SELECT * FROM `cd_miniprogram`
--    WHERE `name` IN ('app_name', 'pre_nickname', 'mini_intro', 'poster_desc',
--                     'disclaimers', 'copyright', 'author_income_intro', 'author_protocol');
--
-- 回滚示例（按主键逐行还原）：
-- UPDATE `cd_config` c JOIN `cd_config_bak_20261210` b ON c.id = b.id SET c.data = b.data;
-- UPDATE `cd_miniprogram` m JOIN `cd_miniprogram_bak_20261210` b ON m.id = b.id SET m.data = b.data;
