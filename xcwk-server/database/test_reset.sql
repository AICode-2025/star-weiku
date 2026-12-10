-- 警告：本脚本含 DELETE/UPDATE 业务数据，仅供本地测试环境重置用，禁止在生产库执行；
-- 不在 deploy/pull.sh 自动迁移列表中。库名由 mysql 命令行指定，不再写死 USE bxb;

-- 重置测试用户（user_id=1）的业务数据，保证验证可重复
UPDATE `cd_user` SET `money`=1000.00, `user_score`=20000.00, `vip_id`=1,
  `expiretime`=UNIX_TIMESTAMP()+2592000, `is_spread`=0, `is_author`=0
WHERE `user_id`=1;

DELETE FROM `cd_sucai_order` WHERE `user_id`=1;
DELETE FROM `cd_topic_order` WHERE `user_id`=1;
DELETE FROM `cd_vip_order`  WHERE `user_id`=1;
DELETE FROM `cd_score_order` WHERE `user_id`=1;
DELETE FROM `cd_score_record` WHERE `user_id`=1;
DELETE FROM `cd_vip_unlock` WHERE `user_id`=1;
DELETE FROM `cd_user_fav` WHERE `user_id`=1;
DELETE FROM `cd_invite_record` WHERE `user_id`=1 OR `help_user_id`=1;
DELETE FROM `cd_task_record` WHERE `user_id`=1;
DELETE FROM `cd_withdraw_apply` WHERE `user_id`=1;
DELETE FROM `cd_spread_apply` WHERE `user_id`=1;
DELETE FROM `cd_author_apply` WHERE `user_id`=1;
DELETE FROM `cd_sucai_report` WHERE `user_id`=1;
DELETE FROM `cd_user_upgrade` WHERE `user_id`=1;

UPDATE `cd_vip_card` SET `status`=0, `user_id`=0, `active_time`=0 WHERE `card_no`='TESTCARD001';

UPDATE `cd_sucai` SET `invite_num`=1, `is_open_invite`=1, `is_vip_unlock_open`=1,
  `vip_id`=1, `sucai_score`=299.00, `sucai_price`=9.90
WHERE `sucai_id`=1;

SELECT 'reset done' AS result;
