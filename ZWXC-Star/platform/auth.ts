/** 登录适配：微信小程序 code；其余端短信（后端 smsLogin 未就绪，保留签名占位） */
import { qrcodeLogin, smsLogin } from '../api/user'
import type { UserInfo } from '../types/models'

export function canSmsLogin(): boolean {
	// 后端 User/smsLogin 已在 route.php:12 注册；但发送验证码接口仍缺失，
	// 验证码需由 SmsAuth/其它通道获取，故首版默认关闭，待发送码接口就绪后开启。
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

export function sendSmsCode(_mobile: string): Promise<void> {
	// 后端尚无发送验证码接口（route.php 无 sendSms/smsCode），不伪造
	return Promise.reject(new Error('发送验证码接口后端未提供'))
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
