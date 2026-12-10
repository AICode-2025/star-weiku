-- ============================================================
-- 星辰微库后端 · P0/P1 核心表结构（规范化版）
-- 相对原系统修正：
--   1. 金额统一 decimal(12,2)，不再用 varchar
--   2. user_id 统一 int unsigned，修复 smallint 溢出
--   3. 全部 InnoDB + utf8mb4
--   4. 补齐高频索引（user_id / sucai_id / order_no 唯一）
--   5. 每表保留 tenant_id 支持多租户
-- 兼容 MySQL 5.7 / 8.x
-- ============================================================
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 用户
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_user`;
CREATE TABLE `cd_user` (
  `user_id`        int unsigned NOT NULL AUTO_INCREMENT,
  `openid`         varchar(64)  NOT NULL DEFAULT ''  COMMENT '小程序 openid',
  `unionid`        varchar(64)  NOT NULL DEFAULT ''  COMMENT '开放平台 unionid',
  `nickname`       varchar(64)  NOT NULL DEFAULT '',
  `headimg`        varchar(255) NOT NULL DEFAULT '',
  `username`       varchar(50)  NOT NULL DEFAULT ''  COMMENT '账号登录名（可空）',
  `password`       varchar(255) NOT NULL DEFAULT '',
  `mobilephone`    varchar(20)  NOT NULL DEFAULT '',
  `realname`       varchar(50)  NOT NULL DEFAULT '',
  `wechat`         varchar(50)  NOT NULL DEFAULT '',
  `alipay_account` varchar(100) NOT NULL DEFAULT '',
  `alipay_qrcode`  varchar(255) NOT NULL DEFAULT '',
  `vip_id`         int unsigned NOT NULL DEFAULT 0   COMMENT '会员等级',
  `expiretime`     int unsigned NOT NULL DEFAULT 0   COMMENT '会员到期时间戳',
  `user_score`     decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT '积分余额',
  `money`          decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT '可提现余额',
  `pid`            int unsigned NOT NULL DEFAULT 0   COMMENT '上级推荐人',
  `is_spread`      tinyint(1) NOT NULL DEFAULT 0     COMMENT '推广员',
  `is_author`      tinyint(1) NOT NULL DEFAULT 0     COMMENT '创作者',
  `is_author_verify` tinyint(1) NOT NULL DEFAULT 0   COMMENT '创作者免审',
  `is_virtual_author` tinyint(1) NOT NULL DEFAULT 0  COMMENT '虚拟创作者',
  `user_sign`      varchar(255) NOT NULL DEFAULT '',
  `user_background` varchar(255) NOT NULL DEFAULT '',
  `status`         tinyint(1) NOT NULL DEFAULT 1     COMMENT '1正常 0禁用',
  `tenant_id`      int unsigned NOT NULL DEFAULT 1,
  `create_time`    int unsigned NOT NULL DEFAULT 0,
  `update_time`    int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_openid` (`openid`),
  KEY `idx_unionid` (`unionid`),
  KEY `idx_pid` (`pid`),
  KEY `idx_tenant` (`tenant_id`),
  KEY `idx_mobile` (`mobilephone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户主表';

-- ------------------------------------------------------------
-- 会员等级
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_vip`;
CREATE TABLE `cd_vip` (
  `vip_id`       int unsigned NOT NULL AUTO_INCREMENT,
  `name`         varchar(50) NOT NULL DEFAULT '',
  `level`        tinyint unsigned NOT NULL DEFAULT 1,
  `days`         int unsigned NOT NULL DEFAULT 30   COMMENT '有效期天数',
  `price`        decimal(10,2) NOT NULL DEFAULT 0.00,
  `free_times`   int unsigned NOT NULL DEFAULT 0    COMMENT '每日免费下载次数',
  `first_distr_rate`  decimal(5,4) NOT NULL DEFAULT 0.0000 COMMENT '直推分润比例',
  `second_distr_rate` decimal(5,4) NOT NULL DEFAULT 0.0000 COMMENT '二级分润比例',
  `pay_rate`     decimal(5,2) NOT NULL DEFAULT 1.00 COMMENT '付费折扣(0.8=8折)',
  `upgrade_condi` int unsigned NOT NULL DEFAULT 0   COMMENT '积分升级门槛',
  `bonus_score`  int unsigned NOT NULL DEFAULT 0    COMMENT '开通赠送积分',
  `vip_icon`     varchar(255) NOT NULL DEFAULT ''   COMMENT '会员图标',
  `vip_intro`    text NULL                          COMMENT '会员介绍（富文本，前端会员开通说明）',
  `sort`         int NOT NULL DEFAULT 0,
  `status`       tinyint(1) NOT NULL DEFAULT 1,
  `tenant_id`    int unsigned NOT NULL DEFAULT 1,
  `create_time`  int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`vip_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级';

-- ------------------------------------------------------------
-- 会员订单
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_vip_order`;
CREATE TABLE `cd_vip_order` (
  `vip_order_id`   int unsigned NOT NULL AUTO_INCREMENT,
  `vip_order_no`   varchar(40) NOT NULL DEFAULT '',
  `user_id`        int unsigned NOT NULL DEFAULT 0,
  `vip_id`         int unsigned NOT NULL DEFAULT 0,
  `price`          decimal(10,2) NOT NULL DEFAULT 0.00,
  `pay_type`       tinyint(1) NOT NULL DEFAULT 1   COMMENT '1微信 2支付宝 3积分',
  `pay_status`     tinyint(1) NOT NULL DEFAULT 0   COMMENT '0待支付 1已支付',
  `transaction_id` varchar(64) NOT NULL DEFAULT '',
  `pay_time`       int unsigned NOT NULL DEFAULT 0,
  `tenant_id`      int unsigned NOT NULL DEFAULT 1,
  `app_id`         int unsigned NOT NULL DEFAULT 1 COMMENT '应用ID',
  `create_time`    int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`vip_order_id`),
  UNIQUE KEY `uk_order_no` (`vip_order_no`),
  KEY `idx_user` (`user_id`),
  KEY `idx_status` (`pay_status`),
  KEY `idx_app` (`app_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员订单';

-- ------------------------------------------------------------
-- 会员卡密
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_vip_card`;
CREATE TABLE `cd_vip_card` (
  `vip_card_id` int unsigned NOT NULL AUTO_INCREMENT,
  `card_no`     varchar(40) NOT NULL DEFAULT '',
  `vip_id`      int unsigned NOT NULL DEFAULT 0,
  `days`        int unsigned NOT NULL DEFAULT 30,
  `status`      tinyint(1) NOT NULL DEFAULT 0  COMMENT '0未激活 1已激活',
  `user_id`     int unsigned NOT NULL DEFAULT 0,
  `active_time` int unsigned NOT NULL DEFAULT 0,
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`vip_card_id`),
  UNIQUE KEY `uk_card_no` (`card_no`),
  KEY `idx_user` (`user_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员卡密';

-- ------------------------------------------------------------
-- 会员额度解锁记录
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_vip_unlock`;
CREATE TABLE `cd_vip_unlock` (
  `vip_unlock_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`       int unsigned NOT NULL DEFAULT 0,
  `sucai_id`      int unsigned NOT NULL DEFAULT 0,
  `tenant_id`     int unsigned NOT NULL DEFAULT 1,
  `create_time`   int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`vip_unlock_id`),
  KEY `idx_user_sucai` (`user_id`,`sucai_id`),
  KEY `idx_sucai` (`sucai_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员额度解锁';

-- ------------------------------------------------------------
-- 素材分类
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_sucai_cat`;
CREATE TABLE `cd_sucai_cat` (
  `sucai_cat_id` int unsigned NOT NULL AUTO_INCREMENT,
  `pid`          int unsigned NOT NULL DEFAULT 0,
  `name`         varchar(50) NOT NULL DEFAULT '',
  `path`         varchar(255) NOT NULL DEFAULT '' COMMENT '层级路径',
  `sort`         int NOT NULL DEFAULT 0,
  `is_suggest`   tinyint(1) NOT NULL DEFAULT 0,
  `status`       tinyint(1) NOT NULL DEFAULT 1,
  `tenant_id`    int unsigned NOT NULL DEFAULT 1,
  `create_time`  int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`sucai_cat_id`),
  KEY `idx_pid` (`pid`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材分类';

-- ------------------------------------------------------------
-- 素材类型（图文/视频/音频/文档/网盘）
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_sucai_type`;
CREATE TABLE `cd_sucai_type` (
  `sucai_type_id`   int unsigned NOT NULL AUTO_INCREMENT,
  `sucai_type_name` varchar(20) NOT NULL DEFAULT '',
  `sort`            int NOT NULL DEFAULT 0,
  PRIMARY KEY (`sucai_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材类型';

-- ------------------------------------------------------------
-- 素材主表
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_sucai`;
CREATE TABLE `cd_sucai` (
  `sucai_id`         int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`          int unsigned NOT NULL DEFAULT 0   COMMENT '创作者',
  `tenant_id`        int unsigned NOT NULL DEFAULT 1,
  `sucai_cat_id`     int unsigned NOT NULL DEFAULT 0,
  `sucai_type_id`    tinyint unsigned NOT NULL DEFAULT 1 COMMENT '1图文 2视频 3音频 4文档 5网盘',
  `title`            varchar(255) NOT NULL DEFAULT '',
  `sucai_content`    longtext,
  `sucai_images`     text,
  `sucai_video`      varchar(500) NOT NULL DEFAULT '',
  `sucai_audio`      varchar(500) NOT NULL DEFAULT '',
  `sucai_doc`        varchar(500) NOT NULL DEFAULT '',
  `sucai_pan`        varchar(500) NOT NULL DEFAULT '',
  `sucai_pan_code`   varchar(50) NOT NULL DEFAULT '',
  `free_content`     longtext COMMENT '免费内容',
  `pay_content`      longtext COMMENT '付费内容',
  `trial_doc`        varchar(500) NOT NULL DEFAULT '',
  `trial_doc_page`   int unsigned NOT NULL DEFAULT 0,
  `audio_free_second` int unsigned NOT NULL DEFAULT 0,
  `video_free_second` int unsigned NOT NULL DEFAULT 0,
  `audio_download`   tinyint(1) NOT NULL DEFAULT 0,
  `video_download`   tinyint(1) NOT NULL DEFAULT 0,
  `sucai_price`      decimal(10,2) NOT NULL DEFAULT 0.00,
  `sucai_virtual_price` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT '划线价',
  `sucai_score`      decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT '积分价',
  `bonus_score`      int unsigned NOT NULL DEFAULT 0,
  `is_open_video`    tinyint(1) NOT NULL DEFAULT 0 COMMENT '激励视频解锁',
  `is_open_invite`   tinyint(1) NOT NULL DEFAULT 0 COMMENT '邀请助力解锁',
  `invite_num`       smallint unsigned NOT NULL DEFAULT 0,
  `is_vip_unlock_open` tinyint(1) NOT NULL DEFAULT 0 COMMENT '会员额度解锁',
  `vip_id`           int unsigned NOT NULL DEFAULT 0 COMMENT '会员专属等级',
  `view_count`       int unsigned NOT NULL DEFAULT 0,
  `download_count`   int unsigned NOT NULL DEFAULT 0,
  `share_count`      int unsigned NOT NULL DEFAULT 0,
  `is_top`           tinyint(1) NOT NULL DEFAULT 0,
  `is_suggest`       tinyint(1) NOT NULL DEFAULT 0,
  `sucai_status`     tinyint(1) NOT NULL DEFAULT 1 COMMENT '1上架 0下架',
  `sucai_keyword`    varchar(500) NOT NULL DEFAULT '',
  `social_group_id`  int unsigned NOT NULL DEFAULT 0,
  `create_time`      int unsigned NOT NULL DEFAULT 0,
  `update_time`      int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`sucai_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_cat` (`sucai_cat_id`),
  KEY `idx_type` (`sucai_type_id`),
  KEY `idx_status_top` (`sucai_status`,`is_top`),
  KEY `idx_tenant` (`tenant_id`),
  FULLTEXT KEY `ft_keyword` (`title`,`sucai_keyword`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材/课程主表';

-- ------------------------------------------------------------
-- 素材订单
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_sucai_order`;
CREATE TABLE `cd_sucai_order` (
  `sucai_order_id` int unsigned NOT NULL AUTO_INCREMENT,
  `sucai_order_no` varchar(40) NOT NULL DEFAULT '',
  `user_id`        int unsigned NOT NULL DEFAULT 0,
  `sucai_id`       int unsigned NOT NULL DEFAULT 0,
  `price`          decimal(10,2) NOT NULL DEFAULT 0.00,
  `pay_type`       tinyint(1) NOT NULL DEFAULT 1  COMMENT '1微信 2支付宝 3积分',
  `pay_status`     tinyint(1) NOT NULL DEFAULT 0  COMMENT '0待支付 1已支付',
  `transaction_id` varchar(64) NOT NULL DEFAULT '',
  `pay_time`       int unsigned NOT NULL DEFAULT 0,
  `tenant_id`      int unsigned NOT NULL DEFAULT 1,
  `app_id`         int unsigned NOT NULL DEFAULT 1 COMMENT '应用ID',
  `create_time`    int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`sucai_order_id`),
  UNIQUE KEY `uk_order_no` (`sucai_order_no`),
  KEY `idx_app` (`app_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_sucai` (`sucai_id`),
  KEY `idx_status` (`pay_status`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材订单';

-- ------------------------------------------------------------
-- 专题
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_sucai_topic`;
CREATE TABLE `cd_sucai_topic` (
  `sucai_topic_id` int unsigned NOT NULL AUTO_INCREMENT,
  `title`       varchar(255) NOT NULL DEFAULT '',
  `cover`       varchar(255) NOT NULL DEFAULT '',
  `price`       decimal(10,2) NOT NULL DEFAULT 0.00,
  `sucai_score` decimal(10,2) NOT NULL DEFAULT 0.00,
  `sort`        int NOT NULL DEFAULT 0,
  `status`      tinyint(1) NOT NULL DEFAULT 1,
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`sucai_topic_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材专题';

DROP TABLE IF EXISTS `cd_topic_sucai`;
CREATE TABLE `cd_topic_sucai` (
  `id`             int unsigned NOT NULL AUTO_INCREMENT,
  `sucai_topic_id` int unsigned NOT NULL DEFAULT 0,
  `sucai_id`       int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_topic_sucai` (`sucai_topic_id`,`sucai_id`),
  KEY `idx_sucai` (`sucai_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='专题-素材关联';

DROP TABLE IF EXISTS `cd_topic_order`;
CREATE TABLE `cd_topic_order` (
  `topic_order_id` int unsigned NOT NULL AUTO_INCREMENT,
  `topic_order_no` varchar(40) NOT NULL DEFAULT '',
  `user_id`        int unsigned NOT NULL DEFAULT 0,
  `sucai_topic_id` int unsigned NOT NULL DEFAULT 0,
  `price`          decimal(10,2) NOT NULL DEFAULT 0.00,
  `pay_type`       tinyint(1) NOT NULL DEFAULT 1  COMMENT '1微信 3积分',
  `pay_status`     tinyint(1) NOT NULL DEFAULT 0,
  `transaction_id` varchar(64) NOT NULL DEFAULT '',
  `pay_time`       int unsigned NOT NULL DEFAULT 0,
  `tenant_id`      int unsigned NOT NULL DEFAULT 1,
  `app_id`         int unsigned NOT NULL DEFAULT 1 COMMENT '应用ID',
  `create_time`    int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`topic_order_id`),
  UNIQUE KEY `uk_order_no` (`topic_order_no`),
  KEY `idx_app` (`app_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_topic` (`sucai_topic_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='专题订单';

-- ------------------------------------------------------------
-- 积分
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_score_record`;
CREATE TABLE `cd_score_record` (
  `score_record_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`         int unsigned NOT NULL DEFAULT 0,
  `score`           decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT '正加负减',
  `type`            tinyint unsigned NOT NULL DEFAULT 0 COMMENT '1签到 2支付 3推荐 4开会员 5积分解锁 6升级 7创作者发布',
  `remark`          varchar(255) NOT NULL DEFAULT '',
  `sucai_id`        int unsigned NOT NULL DEFAULT 0,
  `order_no`        varchar(40) NOT NULL DEFAULT '',
  `invite_user_id`  int unsigned NOT NULL DEFAULT 0,
  `tenant_id`       int unsigned NOT NULL DEFAULT 1,
  `create_time`     int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`score_record_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分流水';

DROP TABLE IF EXISTS `cd_score_order`;
CREATE TABLE `cd_score_order` (
  `score_order_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`        int unsigned NOT NULL DEFAULT 0,
  `sucai_id`       int unsigned NOT NULL DEFAULT 0,
  `score`          decimal(12,2) NOT NULL DEFAULT 0.00,
  `status`         tinyint(1) NOT NULL DEFAULT 1,
  `tenant_id`      int unsigned NOT NULL DEFAULT 1,
  `create_time`    int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`score_order_id`),
  KEY `idx_user_sucai` (`user_id`,`sucai_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分兑换订单';

-- ------------------------------------------------------------
-- 分销 / 提现
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_rebate_record`;
CREATE TABLE `cd_rebate_record` (
  `rebate_record_id` int unsigned NOT NULL AUTO_INCREMENT,
  `order_no`      varchar(40) NOT NULL DEFAULT '' COMMENT '关联订单号',
  `user_id`       int unsigned NOT NULL DEFAULT 0 COMMENT '分润获得人',
  `rebate_user_id` int unsigned NOT NULL DEFAULT 0 COMMENT '来源用户',
  `rebate_item`   varchar(255) NOT NULL DEFAULT '' COMMENT '分润项说明',
  `rebate_money`  decimal(12,2) NOT NULL DEFAULT 0.00,
  `rebate_type`   tinyint unsigned NOT NULL DEFAULT 0 COMMENT '1直推 2间接 3创作者 4创作者VIP',
  `sucai_id`      int unsigned NOT NULL DEFAULT 0,
  `tenant_id`     int unsigned NOT NULL DEFAULT 1,
  `app_id`        int unsigned NOT NULL DEFAULT 1 COMMENT '应用ID',
  `create_time`   int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`rebate_record_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_app` (`app_id`),
  KEY `idx_order` (`order_no`),
  KEY `idx_type` (`rebate_type`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分润记录';

DROP TABLE IF EXISTS `cd_withdraw_apply`;
CREATE TABLE `cd_withdraw_apply` (
  `withdraw_apply_id` int unsigned NOT NULL AUTO_INCREMENT,
  `withdraw_apply_no` varchar(40) NOT NULL DEFAULT '',
  `user_id`        int unsigned NOT NULL DEFAULT 0,
  `apply_money`    decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT '申请金额',
  `fee`            decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT '手续费',
  `real_money`     decimal(12,2) NOT NULL DEFAULT 0.00 COMMENT '实到金额',
  `pay_type`       tinyint(1) NOT NULL DEFAULT 1 COMMENT '1微信 2支付宝',
  `pay_status`     tinyint(1) NOT NULL DEFAULT 0 COMMENT '0待审核 1已发放 2已拒绝',
  `wx_realname`    varchar(50) NOT NULL DEFAULT '',
  `alipay_account` varchar(100) NOT NULL DEFAULT '',
  `ali_realname`   varchar(50) NOT NULL DEFAULT '',
  `reject_reason`  varchar(255) NOT NULL DEFAULT '',
  `tenant_id`      int unsigned NOT NULL DEFAULT 1,
  `app_id`         int unsigned NOT NULL DEFAULT 1 COMMENT '应用ID',
  `create_time`    int unsigned NOT NULL DEFAULT 0,
  `update_time`    int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`withdraw_apply_id`),
  KEY `idx_app` (`app_id`),
  UNIQUE KEY `uk_apply_no` (`withdraw_apply_no`),
  KEY `idx_user` (`user_id`),
  KEY `idx_status` (`pay_status`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='提现申请';

-- ------------------------------------------------------------
-- 入驻申请
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_spread_apply`;
CREATE TABLE `cd_spread_apply` (
  `spread_apply_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`     int unsigned NOT NULL DEFAULT 0,
  `realname`    varchar(50) NOT NULL DEFAULT '',
  `mobilephone` varchar(20) NOT NULL DEFAULT '',
  `wechat`      varchar(50) NOT NULL DEFAULT '',
  `status`      tinyint(1) NOT NULL DEFAULT 0 COMMENT '0待审 1通过 2拒绝',
  `remark`      varchar(255) NOT NULL DEFAULT '',
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`spread_apply_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推广员申请';

DROP TABLE IF EXISTS `cd_author_apply`;
CREATE TABLE `cd_author_apply` (
  `author_apply_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`     int unsigned NOT NULL DEFAULT 0,
  `realname`    varchar(50) NOT NULL DEFAULT '',
  `mobilephone` varchar(20) NOT NULL DEFAULT '',
  `wechat`      varchar(50) NOT NULL DEFAULT '',
  `status`      tinyint(1) NOT NULL DEFAULT 0 COMMENT '0待审 1通过 2拒绝',
  `remark`      varchar(255) NOT NULL DEFAULT '',
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`author_apply_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='创作者申请';

-- ------------------------------------------------------------
-- 互动
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_user_fav`;
CREATE TABLE `cd_user_fav` (
  `user_fav_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`     int unsigned NOT NULL DEFAULT 0,
  `sucai_id`    int unsigned NOT NULL DEFAULT 0,
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_fav_id`),
  UNIQUE KEY `uk_user_sucai` (`user_id`,`sucai_id`),
  KEY `idx_sucai` (`sucai_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏';

DROP TABLE IF EXISTS `cd_subscribe`;
CREATE TABLE `cd_subscribe` (
  `subscribe_id`     int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`          int unsigned NOT NULL DEFAULT 0 COMMENT '被关注者',
  `subscribe_user_id` int unsigned NOT NULL DEFAULT 0 COMMENT '关注者',
  `tenant_id`        int unsigned NOT NULL DEFAULT 1,
  `create_time`      int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`subscribe_id`),
  UNIQUE KEY `uk_sub` (`user_id`,`subscribe_user_id`),
  KEY `idx_user` (`subscribe_user_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='关注关系';

DROP TABLE IF EXISTS `cd_view_log`;
CREATE TABLE `cd_view_log` (
  `view_log_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`     int unsigned NOT NULL DEFAULT 0,
  `sucai_id`    int unsigned NOT NULL DEFAULT 0,
  `view_page`   varchar(250) NOT NULL DEFAULT '' COMMENT '页面访问埋点（无 sucai_id 时用）',
  `user_agent`  varchar(500) NOT NULL DEFAULT '' COMMENT '客户端 UA',
  `ip`          varchar(46) NOT NULL DEFAULT '',
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  `app_id`      int unsigned NOT NULL DEFAULT 1,
  PRIMARY KEY (`view_log_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_sucai` (`sucai_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='浏览日志';

DROP TABLE IF EXISTS `cd_task_record`;
CREATE TABLE `cd_task_record` (
  `task_record_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`     int unsigned NOT NULL DEFAULT 0,
  `sucai_id`    int unsigned NOT NULL DEFAULT 0,
  `task_type`   tinyint(1) NOT NULL DEFAULT 1 COMMENT '1激励视频 2邀请',
  `status`      tinyint(1) NOT NULL DEFAULT 0 COMMENT '0进行中 1完成',
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`task_record_id`),
  KEY `idx_user_sucai` (`user_id`,`sucai_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务记录';

DROP TABLE IF EXISTS `cd_invite_record`;
CREATE TABLE `cd_invite_record` (
  `invite_record_id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id`      int unsigned NOT NULL DEFAULT 0 COMMENT '被助力者',
  `help_user_id` int unsigned NOT NULL DEFAULT 0 COMMENT '助力者',
  `sucai_id`     int unsigned NOT NULL DEFAULT 0,
  `tenant_id`    int unsigned NOT NULL DEFAULT 1,
  `create_time`  int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`invite_record_id`),
  UNIQUE KEY `uk_help` (`user_id`,`help_user_id`,`sucai_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='邀请助力';

-- ------------------------------------------------------------
-- 举报
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_sucai_report_type`;
CREATE TABLE `cd_sucai_report_type` (
  `sucai_report_type_id`   int unsigned NOT NULL AUTO_INCREMENT,
  `sucai_report_type_name` varchar(50) NOT NULL DEFAULT '',
  `sucai_report_type_desc` varchar(250) DEFAULT '',
  `sort`                   int NOT NULL DEFAULT 0,
  PRIMARY KEY (`sucai_report_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='举报类型';

DROP TABLE IF EXISTS `cd_sucai_report`;
CREATE TABLE `cd_sucai_report` (
  `sucai_report_id` int unsigned NOT NULL AUTO_INCREMENT,
  `sucai_id`        int unsigned NOT NULL DEFAULT 0,
  `user_id`         int unsigned NOT NULL DEFAULT 0,
  `sucai_report_type_id` int unsigned NOT NULL DEFAULT 0,
  `reason`          varchar(500) NOT NULL DEFAULT '',
  `status`          tinyint(1) NOT NULL DEFAULT 0 COMMENT '0待处理 1已处理',
  `tenant_id`       int unsigned NOT NULL DEFAULT 1,
  `create_time`     int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`sucai_report_id`),
  KEY `idx_sucai` (`sucai_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材举报';

-- ------------------------------------------------------------
-- 运营配置
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_swiper`;
CREATE TABLE `cd_swiper` (
  `swiper_id`   int unsigned NOT NULL AUTO_INCREMENT,
  `title`       varchar(100) NOT NULL DEFAULT '',
  `image`       varchar(255) NOT NULL DEFAULT '',
  `url`         varchar(255) NOT NULL DEFAULT '',
  `sort`        int NOT NULL DEFAULT 0,
  `status`      tinyint(1) NOT NULL DEFAULT 1,
  `tenant_id`   int unsigned NOT NULL DEFAULT 1,
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`swiper_id`),
  KEY `idx_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='首页轮播';

DROP TABLE IF EXISTS `cd_config`;
CREATE TABLE `cd_config` (
  `id`        int unsigned NOT NULL AUTO_INCREMENT,
  `name`      varchar(64) NOT NULL DEFAULT '',
  `data`      text,
  `tenant_id` int unsigned NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_name_tenant` (`name`,`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='业务配置KV';

DROP TABLE IF EXISTS `cd_file`;
CREATE TABLE `cd_file` (
  `file_id`     int unsigned NOT NULL AUTO_INCREMENT,
  `filepath`    varchar(500) NOT NULL DEFAULT '',
  `hash`        char(32) NOT NULL DEFAULT '',
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`file_id`),
  KEY `idx_hash` (`hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='上传文件';

-- ------------------------------------------------------------
-- 后台账号
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_admin_user`;
CREATE TABLE `cd_admin_user` (
  `admin_user_id` int unsigned NOT NULL AUTO_INCREMENT,
  `username`      varchar(50) NOT NULL DEFAULT '',
  `password`      varchar(255) NOT NULL DEFAULT '',
  `nickname`      varchar(50) NOT NULL DEFAULT '',
  `role_id`       int unsigned NOT NULL DEFAULT 1,
  `status`        tinyint(1) NOT NULL DEFAULT 1,
  `last_login_time` int unsigned NOT NULL DEFAULT 0,
  `last_login_ip` varchar(46) NOT NULL DEFAULT '',
  `create_time`   int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`admin_user_id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台管理员';

DROP TABLE IF EXISTS `cd_role`;
CREATE TABLE `cd_role` (
  `role_id`     int unsigned NOT NULL AUTO_INCREMENT,
  `name`        varchar(50) NOT NULL DEFAULT '',
  `access`      text COMMENT '权限节点',
  `status`      tinyint(1) NOT NULL DEFAULT 1 COMMENT '1启用 0禁用',
  `create_time` int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台角色';

-- ------------------------------------------------------------
-- 后台权限节点
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_access`;
CREATE TABLE `cd_access` (
  `id`         int unsigned NOT NULL AUTO_INCREMENT,
  `role_id`    int unsigned NOT NULL DEFAULT 0,
  `purviewval` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_role` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台权限节点';

-- ------------------------------------------------------------
-- 后台菜单节点
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_node`;
CREATE TABLE `cd_node` (
  `id`      int unsigned NOT NULL AUTO_INCREMENT,
  `title`   varchar(50) NOT NULL DEFAULT '',
  `val`     varchar(255) NOT NULL DEFAULT '',
  `pid`     int unsigned NOT NULL DEFAULT 0,
  `sortid`  int NOT NULL DEFAULT 0,
  `status`  tinyint(1) NOT NULL DEFAULT 1,
  `is_menu` tinyint(1) NOT NULL DEFAULT 1,
  `icon`    varchar(60) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_pid` (`pid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台菜单节点';

-- ------------------------------------------------------------
-- 扩展模型（表单/内容模型）
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_extend`;
CREATE TABLE `cd_extend` (
  `extend_id`  int unsigned NOT NULL AUTO_INCREMENT,
  `title`      varchar(250) NOT NULL DEFAULT '',
  `table_name` varchar(250) NOT NULL DEFAULT '',
  `type`       smallint NOT NULL DEFAULT 1 COMMENT '1内容模型 2表单模型',
  `action`     varchar(250) NOT NULL DEFAULT '',
  `order_by`   varchar(250) NOT NULL DEFAULT '',
  `status`     tinyint(1) NOT NULL DEFAULT 1,
  `is_post`    tinyint(1) NOT NULL DEFAULT 0,
  `sortid`     int NOT NULL DEFAULT 100,
  PRIMARY KEY (`extend_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='扩展模型';

-- ------------------------------------------------------------
-- 后台日志（登录/操作/异常）
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cd_log`;
CREATE TABLE `cd_log` (
  `log_id`           int unsigned NOT NULL AUTO_INCREMENT,
  `application_name` varchar(50) NOT NULL DEFAULT '',
  `username`         varchar(100) NOT NULL DEFAULT '',
  `url`              varchar(500) NOT NULL DEFAULT '',
  `ip`               varchar(46) NOT NULL DEFAULT '',
  `useragent`        varchar(500) NOT NULL DEFAULT '',
  `content`          text,
  `type`             tinyint(1) NOT NULL DEFAULT 1 COMMENT '1登录 2操作 3异常',
  `create_time`      int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`log_id`),
  KEY `idx_type` (`type`),
  KEY `idx_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台日志';

-- ============================================================
-- 初始化数据
-- ============================================================
INSERT INTO `cd_sucai_type` (`sucai_type_id`,`sucai_type_name`,`sort`) VALUES
  (1,'图文',1),(2,'视频',2),(3,'音频',3),(4,'文档',4),(5,'网盘',5)
ON DUPLICATE KEY UPDATE `sucai_type_name`=VALUES(`sucai_type_name`);

INSERT INTO `cd_sucai_report_type` (`sucai_report_type_name`,`sucai_report_type_desc`,`sort`) VALUES
  ('内容侵权','',1),('虚假资源','',2),('链接失效','',3),('违法违规','',4),('其他','',5);

INSERT INTO `cd_vip` (`name`,`level`,`days`,`price`,`free_times`,`first_distr_rate`,`second_distr_rate`,`pay_rate`,`upgrade_condi`,`bonus_score`,`sort`,`status`,`tenant_id`,`create_time`) VALUES
  ('青铜会员',1,30,9.90,1,0.1000,0.0500,0.78,1000,0,1,1,1,UNIX_TIMESTAMP()),
  ('白银会员',2,60,99.00,20,0.3000,0.1000,0.70,2000,0,2,1,1,UNIX_TIMESTAMP()),
  ('黄金会员',3,180,299.00,50,0.5000,0.1500,0.50,5000,0,3,1,1,UNIX_TIMESTAMP());

-- 会员开通说明（前端会员页「会员开通说明」富文本，后台可在「会员管理-扩展信息」改写）
UPDATE `cd_vip` SET `vip_intro` = '<p>1、会员有效期内可免费查看下载平台素材，每日免费额度见「会员权益」；</p><p>2、会员购买付费素材享专属折扣，折扣力度随会员等级提升；</p><p>3、会员到期后权益自动失效，已解锁的素材仍可继续查看；</p><p>4、虚拟商品一经开通不支持退款，请确认后再支付。</p>'
  WHERE `level` = 1 AND (`vip_intro` IS NULL OR TRIM(`vip_intro`) = '');
UPDATE `cd_vip` SET `vip_intro` = '<p>1、会员有效期内可免费查看下载平台素材，每日免费额度见「会员权益」；</p><p>2、会员购买付费素材享专属折扣，折扣力度随会员等级提升；</p><p>3、白银会员额外享有更高的推广分润比例；</p><p>4、虚拟商品一经开通不支持退款，请确认后再支付。</p>'
  WHERE `level` = 2 AND (`vip_intro` IS NULL OR TRIM(`vip_intro`) = '');
UPDATE `cd_vip` SET `vip_intro` = '<p>1、会员有效期内可免费查看下载平台素材，每日免费额度见「会员权益」；</p><p>2、会员购买付费素材享专属折扣，折扣力度随会员等级提升；</p><p>3、黄金会员享有最高推广分润比例与最长有效期；</p><p>4、虚拟商品一经开通不支持退款，请确认后再支付。</p>'
  WHERE `level` = 3 AND (`vip_intro` IS NULL OR TRIM(`vip_intro`) = '');

INSERT INTO `cd_config` (`name`,`data`,`tenant_id`) VALUES
  ('is_open_distri','1',1),
  ('first_distri_per','0.10',1),
  ('second_distri_per','0.05',1),
  ('withdraw_rate','0.05',1),
  ('min_withdraw_money','3',1),
  ('withdraw_verify_money','200',1),
  ('author_distri_per','0.70',1),
  ('sign_score','10',1),
  ('vip_score','100',1),
  ('invite_score','30',1),
  ('sucai_score','30',1),
  ('pay_display','1',1),
  ('site_title','星辰微库',1),
  ('copyright','',1);

-- 默认后台账号：admin / 123456（首次登录后务必改密码）
INSERT INTO `cd_role` (`name`,`access`,`status`,`create_time`) VALUES ('超级管理员','*',1,UNIX_TIMESTAMP());
INSERT INTO `cd_admin_user` (`username`,`password`,`nickname`,`role_id`,`status`,`create_time`) VALUES
  ('admin', MD5(CONCAT('123456','CHANGE_ME_PASSWORD_SECRET')), '管理员', 1, 1, UNIX_TIMESTAMP());

-- 后台基础菜单
INSERT INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`) VALUES
  (1,'系统管理','admin/Adminuser/index',0,1,1,1,'fa fa-cog'),
  (2,'管理员','admin/Adminuser/index',1,1,1,1,''),
  (3,'角色管理','admin/Role/index',1,2,1,1,''),
  (4,'节点管理','admin/Node/index',1,3,1,1,''),
  (5,'操作日志','admin/Log/index',1,4,1,1,''),
  (10,'内容管理','admin/Cms.Catagory/index',0,2,1,1,'fa fa-file-text'),
  (11,'栏目管理','admin/Cms.Catagory/index',10,1,1,1,''),
  (12,'文章管理','admin/Cms.Content/index',10,2,1,1,''),
  (20,'扩展模型','admin/Extend/index',0,3,1,1,'fa fa-puzzle-piece'),
  (21,'模型管理','admin/Extend/index',20,1,1,1,''),
  (22,'字段管理','admin/Field/index',20,2,1,1,''),
  (23,'表单数据','admin/FormData/index',20,3,1,1,'');

SET FOREIGN_KEY_CHECKS = 1;
