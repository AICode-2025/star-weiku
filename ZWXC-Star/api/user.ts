/** 用户域接口：路径以 route.php 实际存在项为准（qrcodeLogin/getUserInfo/refreshUserInfo） */
import { post } from '../common/request'
import type { UserInfo } from '../types/models'

interface QrcodeLoginParams {
	code: string
	nickname?: string
	headimg?: string
	sex?: number
	district?: string
	pid?: number
}

interface UserPayload {
	userinfo?: UserInfo
	data?: UserInfo
	token?: string
	is_vip?: boolean
}

function normalizeUser(res: UserPayload): { info: UserInfo | null; token: string } {
	const info = res.userinfo || res.data || null
	return { info, token: res.token || '' }
}

/** 微信小程序 code 登录（公开接口，route.php:10） */
export function qrcodeLogin(params: QrcodeLoginParams): Promise<{ info: UserInfo | null; token: string }> {
	return post<UserPayload>('User/qrcodeLogin', { data: params as unknown as Record<string, unknown> }).then(normalizeUser)
}

/** 短信登录（route.php:12 / User.php:198）：参数用 mobile/code/pid，不用 phone */
export function smsLogin(params: { mobile: string; code: string; pid?: number }): Promise<{ info: UserInfo | null; token: string }> {
	return post<UserPayload>('User/smsLogin', { data: params as unknown as Record<string, unknown> }).then(normalizeUser)
}

/** 刷新用户信息（需登录，route.php:41） */
export function refreshUserInfo(): Promise<{ info: UserInfo | null; token: string }> {
	return post<UserPayload>('User/refreshUserInfo', { needAuth: true }).then(normalizeUser)
}

/** 获取用户信息（公开接口，route.php:11；需 user_id） */
export function getUserInfo(userId: number): Promise<UserInfo> {
	return post<UserInfo>('User/getUserInfo', { data: { user_id: userId } })
}
