<?php
/**
 * 后台功能开关：控制器 => 功能模块键（feature_key）
 *
 * 规则（方案 3.4 / 11.3）：
 *  1. 一个控制器只登记一个模块键；未登记 = 通用模块，不做开关校验。
 *  2. 开关数据在 cd_app_feature(app_id, feature_key, enabled)，无记录 = 开启。
 *  3. 超级管理员同样受开关约束；Login / Index / App / Base 为系统入口，不做功能校验。
 *  4. 新增业务模块时在此登记，并在 cd_node 对应菜单填同一个 feature_key。
 */
return [
    // 素材 / 内容
    'Sucai'            => 'sucai',
    'SucaiCat'         => 'sucai',
    'SucaiType'        => 'sucai',
    'SucaiTopic'       => 'sucai',
    'TopicSucai'       => 'sucai',

    // 订单
    'SucaiOrder'       => 'order',
    'TopicOrder'       => 'order',
    'VipOrder'         => 'order',
    'ScoreOrder'       => 'order',

    // 会员
    'Vip'              => 'vip',
    'VipCard'          => 'vip',
    'VipUnlock'        => 'vip',

    // 积分 / 充值
    'ScoreRecord'      => 'score',
    'Member'           => 'score',

    // 分润 / 推广 / 申请
    'RebateRecord'     => 'rebate',
    'SpreadApply'      => 'spread',
    'InviteRecord'     => 'spread',
    'AuthorApply'      => 'author',

    // 提现
    'WithdrawApply'    => 'withdraw',

    // 任务 / 订阅
    'TaskRecord'       => 'task',
    'Subscribe'        => 'task',

    // 举报
    'SucaiReport'      => 'report',
    'SucaiReportType'  => 'report',

    // 站点内容与样式
    'Swiper'           => 'cms',
    'HotKeyword'       => 'cms',
    'MyStyle'          => 'cms',
    'CustomStyle'      => 'cms',
    'Template'         => 'cms',
    'SocialGroup'      => 'cms',

    // 系统
    'Baseconfig'       => 'system',
    'Adminuser'        => 'system',
    'Role'             => 'system',
    'Node'             => 'system',
    'Log'              => 'system',
    'SysUpdate'        => 'system',
    'Extend'           => 'system',
    'Field'            => 'system',
    'FormData'         => 'system',
    'Upload'           => 'system',
    'Uploadconfig'     => 'system',
    'File'             => 'system',
    'FileCat'          => 'system',
    'DocIcon'          => 'system',
    'MiniProgram'      => 'system',
    'MiniUpload'       => 'system',
    'Tenant'           => 'system',
    'TenantDataPanel'  => 'system',
    'Dashboard'        => 'system',
    'Biz'              => 'system',
];
