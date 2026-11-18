-- ----------------------------------------------------------------------------
-- CMS 缺失表补齐（一次性迁移脚本）
-- 参照 xhcms2-framework/data.sql 中 cd_content / cd_frament / cd_position 结构
-- 只建表，不导入任何演示数据；不影响已有表
-- 运行：mysql -u<user> -p <database> < database/patch_cms_tables.sql
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `cd_content` (
  `content_id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(250) DEFAULT NULL,
  `class_id` tinyint DEFAULT NULL,
  `pic` varchar(250) DEFAULT NULL,
  `detail` longtext,
  `status` tinyint DEFAULT NULL,
  `position` varchar(250) DEFAULT NULL,
  `jumpurl` varchar(250) DEFAULT NULL,
  `create_time` int DEFAULT NULL,
  `keyword` varchar(250) DEFAULT NULL,
  `description` text,
  `views` varchar(250) DEFAULT '1',
  `sortid` int DEFAULT NULL,
  `author` varchar(250) DEFAULT NULL,
  PRIMARY KEY (`content_id`),
  KEY `title` (`title`),
  KEY `class_id` (`class_id`),
  KEY `create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cd_frament` (
  `frament_id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(250) DEFAULT NULL,
  `pic` varchar(250) DEFAULT NULL,
  `content` text,
  PRIMARY KEY (`frament_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cd_position` (
  `position_id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(250) DEFAULT NULL COMMENT '标题',
  `sortid` int DEFAULT NULL COMMENT '排序',
  PRIMARY KEY (`position_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cd_catagory` (
  `class_id` int NOT NULL AUTO_INCREMENT,
  `class_name` varchar(250) DEFAULT NULL,
  `subtitle` varchar(250) DEFAULT NULL,
  `type` tinyint DEFAULT NULL,
  `list_tpl` varchar(250) DEFAULT NULL,
  `detail_tpl` varchar(250) DEFAULT NULL,
  `pic` varchar(250) DEFAULT NULL,
  `keyword` varchar(250) DEFAULT NULL,
  `description` text,
  `jumpurl` varchar(250) DEFAULT NULL,
  `sortid` int DEFAULT NULL,
  `pid` tinyint DEFAULT NULL,
  `status` tinyint DEFAULT NULL,
  `filepath` varchar(255) DEFAULT NULL,
  `filename` varchar(32) DEFAULT NULL,
  `module_id` smallint DEFAULT NULL,
  PRIMARY KEY (`class_id`),
  UNIQUE KEY `uk_class_id` (`class_id`),
  KEY `idx_class_name` (`class_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cd_field` (
  `id` int NOT NULL AUTO_INCREMENT,
  `extend_id` int NOT NULL,
  `name` varchar(64) NOT NULL,
  `field` varchar(32) NOT NULL,
  `type` smallint NOT NULL,
  `list_show` tinyint DEFAULT NULL,
  `search_show` tinyint DEFAULT NULL,
  `config` varchar(255) DEFAULT NULL,
  `status` tinyint DEFAULT NULL,
  `align` varchar(24) DEFAULT NULL,
  `note` varchar(255) DEFAULT NULL,
  `message` varchar(255) DEFAULT NULL,
  `validate` varchar(32) DEFAULT NULL,
  `rule` mediumtext,
  `sortid` mediumint DEFAULT '0',
  `default_value` varchar(255) DEFAULT NULL,
  `datatype` varchar(32) DEFAULT NULL,
  `length` varchar(5) DEFAULT NULL,
  `indexdata` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_extend_id` (`extend_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
