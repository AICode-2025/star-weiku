<?php

use think\facade\Route;

// =========================================================
// 公开接口（无需登录）
// =========================================================
$public = [
    // 用户（扫码登录 / 静默登录 / 扫码绑定，均无 token）
    'User/qrcodeLogin', 'User/qrcodeBind', 'User/mockLogin', 'User/find',
    'User/getUserInfo', 'User/updateQrcodeLoginStatus', 'User/updateQrcodeBindStatus',
    'User/smsLogin', 'User/sendSmsCode',
    // H5 微信公众号网页授权（D-015，公开：state/code 自校验）
    'User/h5OauthUrl', 'User/h5OauthLogin',
    // 素材
    'Sucai/findList', 'Sucai/find', 'Sucai/getIndexSuggestSucaiList', 'Sucai/fieldCountInc',
    // 分类
    'SucaiCat/find', 'SucaiCat/findList', 'SucaiCat/getCatTree',
    // 专题
    'SucaiTopic/findList', 'SucaiTopic/find', 'SucaiTopic/findTopicSucaiList',
    // 会员
    'Vip/getVipList', 'Vip/find', 'Vip/getNextVip', 'Vip/getVipCardInfo',
    // 举报类型
    'SucaiReportType/findAll',
    // 素材类型
    'SucaiType/findList', 'SucaiType/find',
    // 社群
    'SocialGroup/findList', 'SocialGroup/find',
    // 浏览
    'ViewLog/add',
    // 运营配置
    'Swiper/findList', 'HotKeyword/getTopHotKeyword', 'HotKeyword/updateHotKeyword',
    'DocIcon/findList', 'MyStyle/findDefault',
    'MiniProgram/getMiniprogramConfig', 'MiniProgram/getMiniQrcode', 'MiniProgram/getDetailMiniQrcode',
    // 支付回调
    'SucaiOrder/notify',
];

foreach ($public as $rule) {
    Route::rule($rule, $rule);
}

// =========================================================
// 需登录接口（挂 JwtAuth 中间件）
// =========================================================
$auth = [
    // 用户
    'User/refreshUserInfo', 'User/saveProfile',
    'User/getUserMobile', 'User/isUsernameExist', 'User/upgradeUser', 'User/findSpreadUserList',
    // 素材（创作者）
    'Sucai/getMySucaiList', 'Sucai/publishSucai',
    'Sucai/getAuthorSucaiList', 'Sucai/getAuthorSucaiCount', 'Sucai/getSubscribeSucaiList',
    // 素材订单
    'SucaiOrder/wechatPay', 'SucaiOrder/getSucaiStatus', 'SucaiOrder/getAuthorOrderCount',
    'SucaiOrder/mockPay', 'SucaiOrder/findList', 'SucaiOrder/findPurchasedList',
    // 专题订单
    'TopicOrder/wechatPay', 'TopicOrder/createTopicScoreOrder', 'TopicOrder/mockPay',
    'TopicOrder/find', 'TopicOrder/getTopicOrderStatus',
    // 统一订单状态（支付结果页轮询，按订单号前缀分派三类订单）
    'Order/queryStatus',
    // 会员订单 / 额度
    'VipOrder/createVipOrder', 'VipOrder/wechatPayVip', 'VipOrder/mockPayVip',
    'VipUnlock/add', 'VipUnlock/getTotalUnlock', 'VipUnlock/getTodayUnlock', 'VipUnlock/getVipUnlock',
    'Vip/exchangeByCard',
    // 收藏 / 关注 / 举报
    'UserFav/findList', 'UserFav/addFav', 'UserFav/deleteFav', 'UserFav/find',
    'Subscribe/findList', 'Subscribe/subscribe', 'Subscribe/cancel',
    'Subscribe/getSubscribeIds', 'Subscribe/isSubscribe',
    'SucaiReport/add',
    // 积分
    'ScoreRecord/findList', 'ScoreRecord/getTodayScore', 'ScoreRecord/sign',
    'ScoreOrder/createScoreOrder', 'ScoreOrder/findByUser',
    // 分销 / 提现 / 入驻
    'RebateRecord/findRebateRecordList',
    'WithdrawApply/findList', 'WithdrawApply/withdraw', 'WithdrawApply/getAlreadyWithdraw',
    'SpreadApply/apply', 'SpreadApply/findByUserId',
    'AuthorApply/apply', 'AuthorApply/findByUserId',
    // 任务 / 邀请
    'TaskRecord/createTaskRecord', 'TaskRecord/getTaskRecord',
    'TaskRecord/finishVideoTask', 'TaskRecord/getDayVideoFinishCount',
    'InviteRecord/createInviteRecord', 'InviteRecord/getUserDayHelpCount',
    // 上传
    'Upload/upload',
    // 订阅消息（取模板 ID / 上报授权结果）
    'SubscribeMsg/getTemplateIds', 'SubscribeMsg/report',
];

foreach ($auth as $rule) {
    Route::rule($rule, $rule)->middleware(['JwtAuth']);
}
