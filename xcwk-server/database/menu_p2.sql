-- 库名由 mysql 命令行指定（.env 的 DATABASE），不再写死 USE bxb;

INSERT INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`)
VALUES (30,'数据总览','admin/Dashboard/index',0,0,1,1,'fa fa-dashboard')
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`), `val`=VALUES(`val`), `status`=1, `is_menu`=1;

-- 测试用初始数据（专题 / 会员卡密 / 余额）
INSERT INTO `cd_sucai_topic` (`title`,`cover`,`price`,`sucai_score`,`sort`,`status`,`tenant_id`,`create_time`)
SELECT '测试专题', '', 19.90, 100, 1, 1, 1, UNIX_TIMESTAMP() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `cd_sucai_topic` WHERE `title`='测试专题');

INSERT INTO `cd_topic_sucai` (`sucai_topic_id`,`sucai_id`)
SELECT t.`sucai_topic_id`, 1 FROM `cd_sucai_topic` t
WHERE t.`title`='测试专题'
  AND NOT EXISTS (SELECT 1 FROM `cd_topic_sucai` x WHERE x.`sucai_topic_id`=t.`sucai_topic_id` AND x.`sucai_id`=1);

INSERT INTO `cd_vip_card` (`card_no`,`vip_id`,`days`,`status`,`user_id`,`tenant_id`,`create_time`)
SELECT 'TESTCARD001', 1, 30, 0, 0, 1, UNIX_TIMESTAMP() FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `cd_vip_card` WHERE `card_no`='TESTCARD001');

UPDATE `cd_user` SET `money`=1000.00, `user_score`=10000.00, `vip_id`=1, `expiretime`=UNIX_TIMESTAMP()+2592000 WHERE `user_id`=1;

UPDATE `cd_sucai` SET `invite_num`=1, `is_open_invite`=1, `is_vip_unlock_open`=1, `vip_id`=1, `sucai_score`=299.00 WHERE `sucai_id`=1;

SELECT 'menu_p2 done' AS result;
