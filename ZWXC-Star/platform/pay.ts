/** 支付适配：仅微信；iOS 禁售虚拟内容（AGENTS.md 4.6-24/25） */
import type { PayParams, PayResult } from '../types/models'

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

/** 支付统一签名：各端实现收敛在此，页面只调 pay() */
export function pay(params: PayParams): Promise<PayResult> {
	if (!canSellVirtual()) {
		return Promise.resolve({ success: false, orderNo: params.orderNo, msg: 'iOS 不支持虚拟内容购买' })
	}
	// #ifdef MP-WEIXIN
	return wxMiniPay(params)
	// #endif
	// #ifdef APP-ANDROID
	return appPay(params)
	// #endif
	// #ifdef H5
	return h5Pay(params)
	// #endif
	return Promise.resolve({ success: false, orderNo: params.orderNo, msg: '当前平台不支持支付' })
}

function wxMiniPay(params: PayParams): Promise<PayResult> {
	// P3 接真实 JSAPI；P1 仅保留签名占位
	return Promise.resolve({ success: false, orderNo: params.orderNo, msg: '支付能力待 P3 接入' })
}
function appPay(params: PayParams): Promise<PayResult> {
	return Promise.resolve({ success: false, orderNo: params.orderNo, msg: '支付能力待 P3 接入' })
}
function h5Pay(params: PayParams): Promise<PayResult> {
	return Promise.resolve({ success: false, orderNo: params.orderNo, msg: '支付能力待 P3 接入' })
}
