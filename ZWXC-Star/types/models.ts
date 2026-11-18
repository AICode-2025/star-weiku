/** 业务模型：字段以接口契约清单与后端控制器为准，未确认字段不预置 */

export interface UserInfo {
	user_id: number
	nickname: string
	headimg: string
	user_sign?: string
	user_background?: string
	integral?: number
	money?: number
	is_author?: number
	is_spread?: number
	vip_id?: number
	vip_name?: string
	pid?: number
}

export interface SucaiItem {
	sucai_id: number
	title: string
	cover?: string
	content?: string
	type?: string
	cat_id?: number
	price?: number
	share_count?: number
	create_time?: string
}

export interface VipItem {
	vip_id: number
	name: string
	price: number
	day?: number
	free_times?: number
}

export interface LoginResult {
	user?: UserInfo
	token?: string
}

/** 支付场景（平台适配层 §五） */
export type PayScene = 'jsapi' | 'h5' | 'app'
export type PayChannel = 'wxpay'

export interface PayParams {
	orderNo: string
	scene: PayScene
	channel: PayChannel
}

export interface PayResult {
	success: boolean
	orderNo: string
	msg?: string
}
