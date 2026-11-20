-- ----------------------------------------------------------------------------
-- 补齐小程序配置（cd_miniprogram）中三处空的富文本内容
--
-- 背景：后台「小程序设置」有三个 wang-editor 富文本字段，库里 data 为空或缺行，
--       导致前端出现「暂无平台简介」「暂无收入说明」「暂无创作者协议内容」空态：
--         mini_intro          （后台 app/admin/view/mini_program/index.html:126-127）
--         author_income_intro （同文件 :298-299，整行缺失）
--         author_protocol     （同文件 :476-477）
-- 说明：本脚本只写默认文案，后台可随时在「小程序设置」里改写，重复执行安全。
-- 运行：mysql -u<user> -p <database> < database/patch_miniprogram_intro.sql
-- ----------------------------------------------------------------------------

-- 平台简介
INSERT INTO `cd_miniprogram` (`name`, `data`, `tenant_id`, `app_id`)
SELECT 'mini_intro',
       '<p>星辰微库是一个面向创作者与学习者的数字素材平台，聚合图文、视频、音频、文档、网盘等多类型资源。</p><p>平台支持创作者自主定价发布素材，用户可单篇购买或开通会员畅享；推广员通过分享链接邀请好友，可获得相应分润。</p><p>如需合作或反馈问题，可通过「我的 - 联系客服」与我们取得联系。</p>',
       1, 1
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `cd_miniprogram` WHERE `name` = 'mini_intro');

UPDATE `cd_miniprogram`
SET `data` = '<p>星辰微库是一个面向创作者与学习者的数字素材平台，聚合图文、视频、音频、文档、网盘等多类型资源。</p><p>平台支持创作者自主定价发布素材，用户可单篇购买或开通会员畅享；推广员通过分享链接邀请好友，可获得相应分润。</p><p>如需合作或反馈问题，可通过「我的 - 联系客服」与我们取得联系。</p>'
WHERE `name` = 'mini_intro' AND (`data` IS NULL OR TRIM(`data`) = '');

-- 创作者收入规则说明
INSERT INTO `cd_miniprogram` (`name`, `data`, `tenant_id`, `app_id`)
SELECT 'author_income_intro',
       '<p>1、创作者发布素材后，用户单篇购买或使用积分解锁，收入按素材售价计入创作者账户；</p><p>2、会员免费解锁你的素材时，平台按「会员价格 × 创作者分成比例」结算，分成比例以后台设置为准；</p><p>3、收入可在「创作中心 - 我的收入」查看，累计满最低提现金额后可申请提现，审核通过后到账微信零钱。</p>',
       1, 1
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `cd_miniprogram` WHERE `name` = 'author_income_intro');

UPDATE `cd_miniprogram`
SET `data` = '<p>1、创作者发布素材后，用户单篇购买或使用积分解锁，收入按素材售价计入创作者账户；</p><p>2、会员免费解锁你的素材时，平台按「会员价格 × 创作者分成比例」结算，分成比例以后台设置为准；</p><p>3、收入可在「创作中心 - 我的收入」查看，累计满最低提现金额后可申请提现，审核通过后到账微信零钱。</p>'
WHERE `name` = 'author_income_intro' AND (`data` IS NULL OR TRIM(`data`) = '');

-- 创作者协议
INSERT INTO `cd_miniprogram` (`name`, `data`, `tenant_id`, `app_id`)
SELECT 'author_protocol',
       '<p>一、创作者应保证所发布素材拥有合法版权或已获得权利人授权，不得上传侵权、违法或违反公序良俗的内容。</p><p>二、素材一经发布，平台有权在推广、展示场景中使用素材封面与简介；创作者保留素材著作权。</p><p>三、素材售价由创作者自主设定，平台按后台公布的比例结算分成，提现规则以「收入规则说明」为准。</p><p>四、出现侵权投诉且创作者无法提供有效授权的，平台有权下架素材并冻结相应收入。</p><p>五、勾选即表示已阅读并同意本协议全部条款。</p>',
       1, 1
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `cd_miniprogram` WHERE `name` = 'author_protocol');

UPDATE `cd_miniprogram`
SET `data` = '<p>一、创作者应保证所发布素材拥有合法版权或已获得权利人授权，不得上传侵权、违法或违反公序良俗的内容。</p><p>二、素材一经发布，平台有权在推广、展示场景中使用素材封面与简介；创作者保留素材著作权。</p><p>三、素材售价由创作者自主设定，平台按后台公布的比例结算分成，提现规则以「收入规则说明」为准。</p><p>四、出现侵权投诉且创作者无法提供有效授权的，平台有权下架素材并冻结相应收入。</p><p>五、勾选即表示已阅读并同意本协议全部条款。</p>'
WHERE `name` = 'author_protocol' AND (`data` IS NULL OR TRIM(`data`) = '');
