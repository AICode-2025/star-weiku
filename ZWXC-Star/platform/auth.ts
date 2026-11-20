/** 登录适配：微信小程序 code；其余端短信（后端 sendSmsCode 存在但通道未配置，保留开关占位） */
import { qrcodeLogin, smsLogin, sendSmsCode as apiSendSmsCode } from '../api/user'
import type { UserInfo } from '../types/models'

export function canSmsLogin(): boolean {
	// 后端 User/sendSmsCode 已存在（route.php:12），但 User.php:235 sendSmsByService
	// 在短信通道未配置时抛「短信服务未配置」，故首版默认关闭，通道配置后开启。
	return false
}

/** 当前端是否为微信小程序：平台差异收口在此，页面不写条件编译 */
export function isMpWeixin(): boolean {
	// #ifdef MP-WEIXIN
	return true
	// #endif
	return false
}

export async function loginByWechat(): Promise<{ info: UserInfo | null; token: string }> {
	// #ifdef MP-WEIXIN
	const loginRes = await uni.login({ provider: 'weixin' })
	const code = (loginRes as unknown as { code?: string }).code || ''
	if (!code) throw new Error('微信登录失败')
	return qrcodeLogin({ code })
	// #endif
	throw new Error('当前平台不支持微信登录')
}

export function sendSmsCode(mobile: string): Promise<void> {
	return apiSendSmsCode(mobile).then(() => {})
}

export function loginBySms(mobile: string, code: string, pid?: number): Promise<{ info: UserInfo | null; token: string }> {
	return smsLogin({ mobile, code, pid })
}

export function logout(): void {
	// 由 user store 处理本地态，这里预留平台侧清理钩子
}

export function getToken(): string {
	return ''
}
