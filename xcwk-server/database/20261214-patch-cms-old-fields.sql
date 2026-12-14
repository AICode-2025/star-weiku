-- ----------------------------------------------------------------------------
-- 补齐老包字段：素材 / 专题 / 社群（幂等，可重复执行）
--
-- 背景：后台表单已经在提交这些字段，但建表时没有对应列，
--       AdminCrud::filterColumns() 会静默丢弃，表现为「后台填了、保存不了」。
--   证据（均在仓库内可核对）：
--     - public/components/admin/sucai/add.js:44/171/199  提交 is_single_cover / audio_title / sucai_doc_title
--     - app/admin/view/sucai/index.html:78/88            列表展示 audio_title / sucai_doc_title
--     - public/components/admin/sucai_topic/add.js       提交 sucai_topic_desc
--     - public/components/admin/social_group/add.js      提交 social_group_keyword / social_group_desc / social_group_url
--
-- 列定义沿用老包 test.sql 的类型（varchar(250)/text/tinyint），只加列不改既有列。
-- 运行：mysql -u<user> -p <database> < database/20261214-patch-cms-old-fields.sql
-- ----------------------------------------------------------------------------
SET @db := DATABASE();

-- 1) cd_sucai：文档标题 / 音频标题 / 单图详情显示封面
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai' AND COLUMN_NAME = 'sucai_doc_title') = 0,
  'ALTER TABLE `cd_sucai` ADD COLUMN `sucai_doc_title` varchar(250) DEFAULT NULL COMMENT ''文档标题''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai' AND COLUMN_NAME = 'audio_title') = 0,
  'ALTER TABLE `cd_sucai` ADD COLUMN `audio_title` varchar(255) DEFAULT NULL COMMENT ''音频标题''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai' AND COLUMN_NAME = 'is_single_cover') = 0,
  'ALTER TABLE `cd_sucai` ADD COLUMN `is_single_cover` tinyint(4) NOT NULL DEFAULT 1 COMMENT ''单图详情显示封面''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) cd_sucai_topic：描述 / 标签 / 推荐标记
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai_topic' AND COLUMN_NAME = 'sucai_topic_desc') = 0,
  'ALTER TABLE `cd_sucai_topic` ADD COLUMN `sucai_topic_desc` text NULL COMMENT ''专题描述''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai_topic' AND COLUMN_NAME = 'sucai_topic_tags') = 0,
  'ALTER TABLE `cd_sucai_topic` ADD COLUMN `sucai_topic_tags` varchar(500) DEFAULT NULL COMMENT ''专题标签''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai_topic' AND COLUMN_NAME = 'is_suggest') = 0,
  'ALTER TABLE `cd_sucai_topic` ADD COLUMN `is_suggest` tinyint(4) NOT NULL DEFAULT 0 COMMENT ''推荐''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 3) cd_social_group：关键词 / 描述 / 链接
SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_social_group' AND COLUMN_NAME = 'social_group_keyword') = 0,
  'ALTER TABLE `cd_social_group` ADD COLUMN `social_group_keyword` varchar(250) DEFAULT NULL COMMENT ''社群关键词''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_social_group' AND COLUMN_NAME = 'social_group_desc') = 0,
  'ALTER TABLE `cd_social_group` ADD COLUMN `social_group_desc` text NULL COMMENT ''社群描述''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_social_group' AND COLUMN_NAME = 'social_group_url') = 0,
  'ALTER TABLE `cd_social_group` ADD COLUMN `social_group_url` varchar(250) DEFAULT NULL COMMENT ''社群链接''',
  'DO 0'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT 'cd_sucai' AS tbl, `COLUMN_NAME` FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai'
  AND COLUMN_NAME IN ('sucai_doc_title','audio_title','is_single_cover')
UNION ALL
SELECT 'cd_sucai_topic', `COLUMN_NAME` FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_sucai_topic'
  AND COLUMN_NAME IN ('sucai_topic_desc','sucai_topic_tags','is_suggest')
UNION ALL
SELECT 'cd_social_group', `COLUMN_NAME` FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'cd_social_group'
  AND COLUMN_NAME IN ('social_group_keyword','social_group_desc','social_group_url');
