/** 支付适配：仅微信；iOS 禁售虚拟内容（AGENTS.md 4.6-24/25）
 *  契约：后端下单接口返回**顶层摊平**的支付参数（业务开发蓝图-接口契约清单.md:77），
 *  没有 pay_params 包裹层。页面拿到下单返回后用 toPayParams() 转换，再调 pay()。
 */
import type { PayOrderData, PayParams, PayResult } from '../types/models'
import { mockPaySucaiOrder, mockPayVipOrder, mockPayTopicOrder } from '../api/member'

/** iOS 端一律 false；其余端 true（具体端判断由编译期 API 提供） */
export function canSellVirtual(): boolean {
	// #ifdef APP-IOS
	return false
	// #endif
	// #ifdef MP-WEIXIN
	return true
	// #endif
	// #ifdef APP-ANDROID || H5 || APP-HARMONY
	return true
	// #endif
	return true
}

/** 下单接口原始返回 → 支付参数（把后端摊平字段搬进 PayParams，字段缺失即视为参数不全）
 *  mockKind：后端 `my.pay_mock=true` 时返回的参数带 mock=true 且签名是占位值，
 *  真机 requestPayment 必然失败，必须改走对应订单的模拟支付接口。 */
export function toPayParams(orderNo: string, data: PayOrderData | null | undefined, mockKind?: string): PayParams {
	const d = (data || {}) as PayOrderData
	const params: PayParams = {
		orderNo: orderNo !== '' ? orderNo : String(d.order_no || d.vip_order_no || '')
	}
	if (d.timeStamp !== undefined) params.timeStamp = String(d.timeStamp)
	if (d.nonceStr !== undefined) params.nonceStr = String(d.nonceStr)
	if (d.package !== undefined) params.package = String(d.package)
	if (d.signType !== undefined) params.signType = String(d.signType)
	if (d.paySign !== undefined) params.paySign = String(d.paySign)
	if (d.appid !== undefined) params.appid = String(d.appid)
	if (d.partnerid !== undefined) params.partnerid = String(d.partnerid)
	if (d.prepayid !== undefined) params.prepayid = String(d.prepayid)
	if (d.noncestr !== undefined) params.noncestr = String(d.noncestr)
	if (d.timestamp !== undefined) params.timestamp = String(d.timestamp)
	if (d.sign !== undefined) params.sign = String(d.sign)
	if (d.orderInfo !== undefined) params.orderInfo = String(d.orderInfo)
	if (d.mweb_url !== undefined) params.mwebUrl = String(d.mweb_url)
	if (d.mock !== undefined) params.mock = d.mock === true
	if (mockKind !== undefined && mockKind !== '') params.mockKind = mockKind
	return params
}

/** 支付统一签名：各端实现收敛在此，页面只调 pay() */
export function pay(params: PayParams): Promise<PayResult> {
	if (!canSellVirtual()) {
		return Promise.resolve({ success: false, orderNo: params.orderNo, msg: 'iOS 不支持虚拟内容购买' })
	}
	// 开发期模拟支付：后端 pay_mock 开启时返回占位签名，走模拟支付接口而非 requestPayment
	if (params.mock === true) return mockPay(params)
	// #ifdef MP-WEIXIN
	return wxMiniPay(params)
	// #endif
	// #ifdef APP-ANDROID
	return appPay(params)
	// #endif
	// #ifdef H5
	return h5Pay(params)
	// #endif
	return Promise.resolve({
		success: false,
		orderNo: params.orderNo,
		msg: '当前平台不支持微信支付，请到微信小程序或 H5 完成购买'
	})
}

/** 模拟支付：按订单类型调后端 mockPay / mockPayVip / TopicOrder::mockPay，由后端真正置为已支付 */
function mockPay(params: PayParams): Promise<PayResult> {
	const kind = String(params.mockKind || '')
	const orderNo = params.orderNo
	let task: Promise<unknown> | null = null
	if (kind === 'sucai') task = mockPaySucaiOrder(orderNo)
	else if (kind === 'vip') task = mockPayVipOrder(orderNo)
	else if (kind === 'topic') task = mockPayTopicOrder(orderNo)
	if (task === null) {
		return Promise.resolve({
			success: false,
			orderNo: orderNo,
			msg: '模拟支付暂不支持该订单类型，请关闭 pay_mock'
		})
	}
	return task.then<PayResult>(() => {
		return { success: true, orderNo: orderNo, msg: '模拟支付成功' }
	}).catch<PayResult>((e: unknown) => {
		return { success: false, orderNo: orderNo, msg: errText(e) }
	})
}

function errText(e: unknown): string {
	const m = (e as Record<string, unknown> | null)?.['msg']
	return m === undefined ? '模拟支付失败' : String(m)
}

interface PayFailInfo {
	errMsg?: string
}

function payErrMsg(err: PayFailInfo): string {
	const msg = String((err && err.errMsg) || '')
	if (msg.indexOf('cancel') >= 0) return '取消支付'
	return '支付失败'
}

/** 小程序 JSAPI：orderInfo = {timeStamp, nonceStr, package, signType, paySign} */
function wxMiniPay(params: PayParams): Promise<PayResult> {
	let info = String(params.orderInfo || '')
	if (info === '') {
		if (!params.paySign || !params.package) {
			return Promise.resolve({ success: false, orderNo: params.orderNo, msg: '支付参数缺失' })
		}
		info = JSON.stringify({
			timeStamp: String(params.timeStamp || ''),
			nonceStr: String(params.nonceStr || ''),
			package: String(params.package || ''),
			signType: String(params.signType || 'MD5'),
			paySign: String(params.paySign || '')
		})
	}
	return requestPayment(params.orderNo, info)
}

/** Android App 支付：orderInfo = {appid, partnerid, prepayid, package, noncestr, timestamp, sign} */
function appPay(params: PayParams): Promise<PayResult> {
	let info = String(params.orderInfo || '')
	if (info === '') {
		if (!params.appid || !params.prepayid || !params.sign) {
			return Promise.resolve({ success: false, orderNo: params.orderNo, msg: '支付参数缺失' })
		}
		info = JSON.stringify({
			appid: String(params.appid || ''),
			partnerid: String(params.partnerid || ''),
			prepayid: String(params.prepayid || ''),
			package: String(params.package || 'Sign=WXPay'),
			noncestr: String(params.noncestr || ''),
			timestamp: String(params.timestamp || ''),
			sign: String(params.sign || '')
		})
	}
	return requestPayment(params.orderNo, info)
}

/** H5 浏览器 MWEB：跳转微信收银台（复用 pages/webview/index，页面层不写平台代码） */
function h5Pay(params: PayParams): Promise<PayResult> {
	const url = String(params.mwebUrl || '')
	if (url === '') {
		return Promise.resolve({ success: false, orderNo: params.orderNo, msg: '支付参数缺失' })
	}
	uni.navigateTo({ url: '/pages/webview/index?url=' + encodeURIComponent(url) })
	return Promise.resolve({ success: true, orderNo: params.orderNo, msg: '已跳转微信支付' })
}

function requestPayment(orderNo: string, orderInfo: string): Promise<PayResult> {
	return new Promise<PayResult>((resolve) => {
		uni.requestPayment({
			provider: 'wxpay',
			orderInfo: orderInfo,
			success: () => {
				resolve({ success: true, orderNo: orderNo })
			},
			fail: (err: PayFailInfo) => {
				resolve({ success: false, orderNo: orderNo, msg: payErrMsg(err) })
			}
		} as unknown as UniApp.RequestPaymentOptions)
	})
}
