/** 会员域 / 积分域 / 收藏关注 / 分销提现 / 专题 / 任务邀请
 * 每个函数的参数名都取自对应 controller 的 $this->request->param(...) 实参，
 * 与 xcwk-server/app/api/route/route.php 的公开/需登录分组一致。
 */
import { post } from '../common/request'
import type { NextVipResult, PayOrderData, ScoreRecordItem, SucaiItem, TopicItem, VipItem, WithdrawItem } from '../types/models'

/* ---------------------------------- 会员 ---------------------------------- */

/** 套餐列表（Vip.php:19-31）：{ data: VipItem[] } */
export function getVipList(): Promise<{ data?: VipItem[] }> {
	return post<{ data?: VipItem[] }>('Vip/getVipList')
}

/** 当前等级 + 下一等级（Vip.php:54-71）：{ nextVip, currentVip, code } */
export function getNextVip(vipId: number): Promise<NextVipResult> {
	return post<NextVipResult>('Vip/getNextVip', { data: { vip_id: vipId } })
}

export function findVip(vipId: number): Promise<VipItem> {
	return post<VipItem>('Vip/find', { data: { vip_id: vipId } })
}

/** 卡密兑换（需登录，Vip.php:74）：参数名 vip_card_no */
export function exchangeByCard(vipCardNo: string): Promise<unknown> {
	return post<unknown>('Vip/exchangeByCard', { data: { vip_card_no: vipCardNo }, needAuth: true })
}

/** 卡密信息预览（公开，Vip.php:130-154）：**扁平结构**，不是嵌套 vip
 * 返回 { code, card_no, used, vip_id, vip_name, vip_level, days, validity_day } */
export interface VipCardInfo {
	code?: number
	card_no?: string
	used?: number
	vip_id?: number
	vip_name?: string
	vip_level?: number
	days?: number
	validity_day?: number
}

export function getVipCardInfo(vipCardNo: string): Promise<VipCardInfo> {
	return post<VipCardInfo>('Vip/getVipCardInfo', { data: { vip_card_no: vipCardNo } })
}

/* ---------------------------------- 积分 ---------------------------------- */

/** 今日积分概览（ScoreRecord.php:35-62）：todayScore/userScore/todaySign/is_sign_video/sign_score */
export interface TodayScoreResult {
	todayScore?: number
	todayUnlockSucaiRecord?: number
	todaySign?: number
	userScore?: number
	today_score?: number
	is_sign?: number
	sign_score?: number
	is_sign_video?: number
	user_score?: number
}

export function getTodayScore(): Promise<TodayScoreResult> {
	return post<TodayScoreResult>('ScoreRecord/getTodayScore', { needAuth: true })
}

export function findScoreRecordList(params: { page?: number; limit?: number } = {}): Promise<{ data?: ScoreRecordItem[]; total?: number }> {
	return post<{ data?: ScoreRecordItem[]; total?: number }>('ScoreRecord/findList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

/** 签到（ScoreRecord.php:64）：is_sign_video 开启时须传 is_video_finish=1 */
export function signScore(params: { is_video_finish?: number } = {}): Promise<{ score?: number }> {
	return post<{ score?: number }>('ScoreRecord/sign', { data: params as unknown as Record<string, unknown>, needAuth: true })
}

/* ------------------------------ 收藏 / 关注 ------------------------------ */

export function findFavList(params: { page?: number; limit?: number } = {}): Promise<{ data?: SucaiItem[]; total?: number }> {
	return post<{ data?: SucaiItem[]; total?: number }>('UserFav/findList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

export function addFav(sucaiId: number): Promise<unknown> {
	return post<unknown>('UserFav/addFav', { data: { sucai_id: sucaiId }, needAuth: true })
}

export function deleteFav(sucaiId: number): Promise<unknown> {
	return post<unknown>('UserFav/deleteFav', { data: { sucai_id: sucaiId }, needAuth: true })
}

/** 是否已收藏（需登录）：后端 `ok($is ? 1 : 0)` 直接返回标量 1/0（UserFav.php:98），不套对象 */
export function findFav(sucaiId: number): Promise<number> {
	return post<number>('UserFav/find', { data: { sucai_id: sucaiId }, needAuth: true })
}

export function findSubscribeList(params: { page?: number; limit?: number } = {}): Promise<{ data?: Array<{ user_id: number; nickname?: string; headimg?: string }>; total?: number }> {
	return post<{ data?: Array<{ user_id: number; nickname?: string; headimg?: string }>; total?: number }>('Subscribe/findList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

/** 关注（Subscribe.php）：参数名 subscribe_user_id */
export function subscribeUser(subscribeUserId: number): Promise<unknown> {
	return post<unknown>('Subscribe/subscribe', { data: { subscribe_user_id: subscribeUserId }, needAuth: true })
}

export function cancelSubscribe(subscribeUserId: number): Promise<unknown> {
	return post<unknown>('Subscribe/cancel', { data: { subscribe_user_id: subscribeUserId }, needAuth: true })
}

/** 是否已关注（需登录）：后端 `ok($is ? 1 : 0)` 直接返回标量 1/0（Subscribe.php:91） */
export function isSubscribe(subscribeUserId: number): Promise<number> {
	return post<number>('Subscribe/isSubscribe', {
		data: { subscribe_user_id: subscribeUserId },
		needAuth: true
	})
}

/* ---------------------------------- 专题 ---------------------------------- */

export function findTopicList(params: { page?: number; limit?: number; sucai_topic_status?: number } = {}): Promise<{ data?: TopicItem[]; total?: number }> {
	return post<{ data?: TopicItem[]; total?: number }>('SucaiTopic/findList', { data: params as unknown as Record<string, unknown> })
}

export function findTopic(sucaiTopicId: number): Promise<TopicItem & { is_paid?: number; sucai_count?: number }> {
	return post<TopicItem & { is_paid?: number; sucai_count?: number }>('SucaiTopic/find', { data: { sucai_topic_id: sucaiTopicId } })
}

export function findTopicSucaiList(params: { sucai_topic_id: number; page?: number; limit?: number }): Promise<{ data?: SucaiItem[]; total?: number }> {
	return post<{ data?: SucaiItem[]; total?: number }>('SucaiTopic/findTopicSucaiList', {
		data: params as unknown as Record<string, unknown>
	})
}

/* ------------------------ 分销 / 提现 / 入驻申请 ------------------------ */

export interface SpreadUserItem {
	user_id: number
	nickname?: string
	headimg?: string
	create_time?: number
}

/** 推广用户列表（User.php:580 findSpreadUserList）：user_type 1=直推 2=下级 */
export function findSpreadUserList(params: { page?: number; limit?: number; user_type?: number } = {}): Promise<{ data?: SpreadUserItem[]; total?: number }> {
	return post<{ data?: SpreadUserItem[]; total?: number }>('User/findSpreadUserList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

export interface RebateItem {
	rebate_record_id: number
	money?: string | number
	rebate_type?: number
	create_time?: number
	user?: { nickname?: string; headimg?: string }
}

/** 分润记录（RebateRecord.php）：rebate_type 过滤 */
export function findRebateRecordList(params: { page?: number; limit?: number; rebate_type?: number } = {}): Promise<{ data?: RebateItem[]; total?: number; money?: string | number }> {
	return post<{ data?: RebateItem[]; total?: number; money?: string | number }>('RebateRecord/findRebateRecordList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

export function findWithdrawList(params: { page?: number; limit?: number } = {}): Promise<{ data?: WithdrawItem[]; total?: number }> {
	return post<{ data?: WithdrawItem[]; total?: number }>('WithdrawApply/findList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

/** 提现（WithdrawApply.php）：apply_money / pay_type / wx_realname / alipay_account / ali_realname */
export function withdraw(params: {
	apply_money: number
	pay_type?: number
	wx_realname?: string
	alipay_account?: string
	ali_realname?: string
}): Promise<unknown> {
	return post<unknown>('WithdrawApply/withdraw', { data: params as unknown as Record<string, unknown>, needAuth: true })
}

/** 已提现金额（WithdrawApply.php:116-123）：后端 `ok(round(...))` 直接返回标量数字 */
export function getAlreadyWithdraw(): Promise<number> {
	return post<number>('WithdrawApply/getAlreadyWithdraw', { needAuth: true })
}

/** 推广员申请（SpreadApply.php）：realname / mobilephone / wechat */
export function applySpread(params: { realname: string; mobilephone: string; wechat: string }): Promise<unknown> {
	return post<unknown>('SpreadApply/apply', { data: params as unknown as Record<string, unknown>, needAuth: true })
}

/** 我的推广申请（SpreadApply.php:52）：后端返回申请行本身，未申请返回 null（不套 data） */
export interface ApplyRow {
	status?: number
	realname?: string
	mobilephone?: string
	wechat?: string
	is_spread?: number
	is_author?: number
}

export function findSpreadApply(): Promise<ApplyRow | null> {
	return post<ApplyRow | null>('SpreadApply/findByUserId', { needAuth: true })
}

/** 创作者申请（AuthorApply.php）：realname / mobilephone / wechat */
export function applyAuthor(params: { realname: string; mobilephone: string; wechat: string }): Promise<unknown> {
	return post<unknown>('AuthorApply/apply', { data: params as unknown as Record<string, unknown>, needAuth: true })
}

/** 我的创作者申请（AuthorApply.php:52）：同 SpreadApply，返回申请行本身或 null */
export function findAuthorApply(): Promise<ApplyRow | null> {
	return post<ApplyRow | null>('AuthorApply/findByUserId', { needAuth: true })
}

/* --------------------------- 会员额度 / 任务 / 邀请 --------------------------- */

/** 会员额度累计（VipUnlock.php getTotalUnlock）：后端直接返回标量数字，用 Number() 取 */
export function getTotalUnlock(): Promise<number> {
	return post<number>('VipUnlock/getTotalUnlock', { needAuth: true })
}

/** 今日已用会员额度（VipUnlock.php getTodayUnlock）：后端直接返回标量数字 */
export function getTodayUnlock(): Promise<number> {
	return post<number>('VipUnlock/getTodayUnlock', { needAuth: true })
}

export function addVipUnlock(sucaiId: number): Promise<unknown> {
	return post<unknown>('VipUnlock/add', { data: { sucai_id: sucaiId }, needAuth: true })
}

/** 记录一次激励视频任务（TaskRecord.php createTaskRecord） */
export function createTaskRecord(sucaiId: number): Promise<{ task_record_id?: number }> {
	return post<{ task_record_id?: number }>('TaskRecord/createTaskRecord', { data: { sucai_id: sucaiId }, needAuth: true })
}

/** 任务记录（TaskRecord.php getTaskRecord）：无记录时返回 task_record_id:0 全零行 */
export interface TaskRecordResult {
	task_record_id?: number
	sucai_id?: number
	status?: number
	is_finish?: number
	is_finish_video?: number
	record?: TaskRecordResult | null
}

export function getTaskRecord(sucaiId: number): Promise<{ data?: TaskRecordResult } & TaskRecordResult> {
	return post<{ data?: TaskRecordResult } & TaskRecordResult>('TaskRecord/getTaskRecord', {
		data: { sucai_id: sucaiId },
		needAuth: true
	})
}

export function finishVideoTask(params: { task_record_id: number; sucai_id: number }): Promise<unknown> {
	return post<unknown>('TaskRecord/finishVideoTask', { data: params as unknown as Record<string, unknown>, needAuth: true })
}

/** 今日已完成视频任务次数（TaskRecord.php getDayVideoFinishCount）：后端返回标量数字 */
export function getDayVideoFinishCount(): Promise<number> {
	return post<number>('TaskRecord/getDayVideoFinishCount', { needAuth: true })
}

/** 今日已助力别人次数（InviteRecord.php getUserDayHelpCount）：后端返回标量数字 */
export function getUserDayHelpCount(): Promise<number> {
	return post<number>('InviteRecord/getUserDayHelpCount', { needAuth: true })
}

/* ---------------------------------- 订单 ---------------------------------- */

export interface SucaiOrderItem {
	sucai_order_id: number
	sucai_id: number
	sucai_order_no?: string
	price?: string | number
	pay_type?: string
	pay_status?: number
	transaction_id?: string
	pay_time?: number
	create_time?: number
	sucai?: SucaiItem | null
}

/** SucaiOrder.php:243-251 findPurchasedList 返回的是**扁平 sucai 行**
 * （`sucaiBriefMap` 的字段 + 平铺的 `unlock_type` / `unlock_time`），不是嵌套 sucai 的订单行。 */
export interface PurchasedItem extends SucaiItem {
	unlock_type: string
	unlock_time: number
}

export function findOrderList(params: { page?: number; limit?: number; pay_status?: string } = {}): Promise<{ data?: SucaiOrderItem[]; total?: number }> {
	return post<{ data?: SucaiOrderItem[]; total?: number }>('SucaiOrder/findList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

export function findPurchasedList(params: { page?: number; limit?: number } = {}): Promise<{ data?: PurchasedItem[]; total?: number }> {
	return post<{ data?: PurchasedItem[]; total?: number }>('SucaiOrder/findPurchasedList', {
		data: params as unknown as Record<string, unknown>,
		needAuth: true
	})
}

/** 下单（SucaiOrder.php wechatPay）：参数名 sucai_id
 *  返回顶层摊平支付参数（见 业务开发蓝图-接口契约清单.md:77），无 pay_params 包裹层 */
export function createSucaiOrder(sucaiId: number): Promise<PayOrderData> {
	return post<PayOrderData>('SucaiOrder/wechatPay', {
		data: { sucai_id: sucaiId },
		needAuth: true
	})
}

export function getSucaiStatus(sucaiId: number): Promise<{ pay_status?: number; is_unlock?: number; access_type?: string; tips?: string }> {
	return post<{ pay_status?: number; is_unlock?: number; access_type?: string; tips?: string }>('SucaiOrder/getSucaiStatus', { data: { sucai_id: sucaiId }, needAuth: true })
}

/** 会员下单（VipOrder.php:18）：只创建待支付订单，返回订单号 / 价格 / 套餐名；
 *  支付参数由后续 wechatPayVip(vip_order_no) 下发，故不是 PayOrderData。 */
export interface VipOrderCreated {
	vip_order_no: string
	price?: number
	vip_name?: string
	is_paid?: number
}

export function createVipOrder(vipId: number): Promise<VipOrderCreated> {
	return post<VipOrderCreated>('VipOrder/createVipOrder', {
		data: { vip_id: vipId },
		needAuth: true
	})
}

export function payVipOrder(vipOrderNo: string): Promise<PayOrderData> {
	return post<PayOrderData>('VipOrder/wechatPayVip', {
		data: { vip_order_no: vipOrderNo },
		needAuth: true
	})
}

/* ---------------------------- 开发期模拟支付（pay_mock） ---------------------------- */

/** 模拟素材订单支付成功（SucaiOrder.php mockPay）：需后端 `my.pay_mock=true`，
 *  否则抛「模拟支付未开启」。已支付时 msg 为「订单已支付」。 */
export function mockPaySucaiOrder(orderNo: string): Promise<{ order_no?: string; is_unlock?: number }> {
	return post<{ order_no?: string; is_unlock?: number }>('SucaiOrder/mockPay', {
		data: { order_no: orderNo },
		needAuth: true
	})
}

/** 模拟会员订单支付成功（VipOrder.php mockPayVip）：同样受 `my.pay_mock` 控制。 */
export function mockPayVipOrder(vipOrderNo: string): Promise<{ is_paid?: number }> {
	return post<{ is_paid?: number }>('VipOrder/mockPayVip', {
		data: { vip_order_no: vipOrderNo },
		needAuth: true
	})
}

/** 模拟专题订单支付成功（TopicOrder.php mockPay）：同样受 `my.pay_mock` 控制。 */
export function mockPayTopicOrder(orderNo: string): Promise<{ order_no?: string; is_unlock?: number }> {
	return post<{ order_no?: string; is_unlock?: number }>('TopicOrder/mockPay', {
		data: { order_no: orderNo },
		needAuth: true
	})
}

/* --------------------------------- 举报类型 -------------------------------- */

export interface ReportTypeItem {
	sucai_report_type_id: number
	name?: string
	sucai_report_type_name?: string
}

/** 举报类型列表（SucaiReportType.php findAll）：后端 `ok($list)` 直接返回数组，
 *  即 body.data 就是 ReportTypeItem[]（不是 {data:[]} 再套一层）。 */
export function findAllReportType(): Promise<ReportTypeItem[]> {
	return post<ReportTypeItem[]>('SucaiReportType/findAll')
}

/** 举报素材（SucaiReport.php add）：参数 sucai_id / sucai_report_type_id / reason */
export function addSucaiReport(params: { sucai_id: number; sucai_report_type_id: number; reason?: string }): Promise<unknown> {
	return post<unknown>('SucaiReport/add', { data: params as unknown as Record<string, unknown>, needAuth: true })
}

/* ------------------------------ 积分解锁 / 专题订单 ------------------------------ */

/** 积分兑换素材（ScoreOrder.php createScoreOrder）：参数 sucai_id；msg「兑换成功」「已兑换」「已解锁」 */
export function createScoreOrder(sucaiId: number): Promise<unknown> {
	return post<unknown>('ScoreOrder/createScoreOrder', { data: { sucai_id: sucaiId }, needAuth: true })
}

/** 查询是否已积分解锁（ScoreOrder.php findByUser）：code===200 表示已兑换 */
export function findScoreOrderByUser(sucaiId: number): Promise<{ code?: number; is_exchange?: number; order?: Record<string, unknown> }> {
	return post<{ code?: number; is_exchange?: number; order?: Record<string, unknown> }>('ScoreOrder/findByUser', {
		data: { sucai_id: sucaiId },
		needAuth: true
	})
}

/** 专题解锁状态（TopicOrder.php getTopicOrderStatus）：未解锁后端返回 data:null */
export function getTopicOrderStatus(sucaiTopicId: number): Promise<Record<string, unknown> | null> {
	return post<Record<string, unknown> | null>('TopicOrder/getTopicOrderStatus', {
		data: { sucai_topic_id: sucaiTopicId },
		needAuth: true
	})
}

/** 专题微信下单（TopicOrder.php wechatPay）：参数 sucai_topic_id */
export function wechatPayTopic(sucaiTopicId: number): Promise<PayOrderData> {
	return post<PayOrderData>('TopicOrder/wechatPay', {
		data: { sucai_topic_id: sucaiTopicId },
		needAuth: true
	})
}

/** 专题积分兑换（TopicOrder.php createTopicScoreOrder）：参数 sucai_topic_id */
export function createTopicScoreOrder(sucaiTopicId: number): Promise<unknown> {
	return post<unknown>('TopicOrder/createTopicScoreOrder', {
		data: { sucai_topic_id: sucaiTopicId },
		needAuth: true
	})
}

/** 统一订单状态（Order.php queryStatus）：支付结果页轮询用。
 *  后端按订单号前缀分派 vip_order / topic_order / sucai_order（口径同 SucaiOrder::notify），
 *  返回统一结构，前端只认 is_paid / is_unlock。 */
export interface OrderStatus {
	order_no: string
	order_type: 'sucai' | 'topic' | 'vip'
	pay_status: number
	is_paid: number
	is_unlock: number
	access_type?: string
	tips?: string
	title?: string
	sucai_id?: number
	sucai_topic_id?: number
	vip_id?: number
	price?: string
	pay_time?: number
	transaction_id?: string
	create_time?: number
	/** 仅会员单：会员到期时间（秒级） */
	expiretime?: number
}

export function queryOrderStatus(orderNo: string): Promise<OrderStatus> {
	return post<OrderStatus>('Order/queryStatus', {
		data: { order_no: orderNo },
		needAuth: true
	})
}

/** 邀请好友助力（InviteRecord.php createInviteRecord）：user_id 是被助力者 */
export function createInviteRecord(params: { user_id: number; sucai_id: number }): Promise<unknown> {
	return post<unknown>('InviteRecord/createInviteRecord', { data: params as unknown as Record<string, unknown>, needAuth: true })
}
