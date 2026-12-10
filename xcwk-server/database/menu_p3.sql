-- 库名由 mysql 命令行指定（.env 的 DATABASE），不再写死 USE bxb;

INSERT INTO `cd_node` (`id`,`title`,`val`,`pid`,`sortid`,`status`,`is_menu`,`icon`) VALUES
(40,'业务管理','admin/Biz/index?table=sucai',0,5,1,1,'fa fa-list'),
(41,'素材管理','admin/Biz/index?table=sucai',40,1,1,1,''),
(42,'素材分类','admin/Biz/index?table=sucai_cat',40,2,1,1,''),
(43,'素材订单','admin/Biz/index?table=sucai_order',40,3,1,1,''),
(44,'用户管理','admin/Biz/index?table=user',40,4,1,1,''),
(45,'会员套餐','admin/Biz/index?table=vip',40,5,1,1,''),
(46,'会员订单','admin/Biz/index?table=vip_order',40,6,1,1,''),
(47,'专题订单','admin/Biz/index?table=topic_order',40,7,1,1,''),
(48,'提现管理','admin/Biz/index?table=withdraw_apply',40,8,1,1,''),
(49,'分润记录','admin/Biz/index?table=rebate_record',40,9,1,1,''),
(50,'推广申请','admin/Biz/index?table=spread_apply',40,10,1,1,''),
(51,'创作者申请','admin/Biz/index?table=author_apply',40,11,1,1,''),
(52,'积分流水','admin/Biz/index?table=score_record',40,12,1,1,'')
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`), `val`=VALUES(`val`), `pid`=VALUES(`pid`),
  `sortid`=VALUES(`sortid`), `status`=1, `is_menu`=1;

SELECT COUNT(*) AS menu_count FROM `cd_node`;
