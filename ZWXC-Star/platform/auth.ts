/** 登录适配：微信小程序 code；H5 公众号网页授权（D-015）；其余端短信（后端 sendSmsCode 存在但通道未配置，保留开关占位） */
import { qrcodeLogin, smsLogin, sendSmsCode as apiSendSmsCode, h5OauthUrl, h5OauthLogin } from '../api/user'
import { env } from '../common/env'
import { getLoginRedirect, setH5OauthState, getH5OauthState, clearH5OauthState, clearLoginRedirect } from '../common/storage'
import type { UserInfo } from '../types/models'

/** 登录形态：小程序 code / H5 微信内网页授权 / H5 非微信浏览器 / 其余端（App、鸿蒙） */
export type LoginMode = 'mp-weixin' | 'h5-wechat' | 'h5-browser' | 'unsupported'

/** H5 网页授权登录结果（openapi.yaml 1.1.0 H5OauthLoginPayload 的前端投影） */
export interface H5OauthResult {
	info: UserInfo | null
	token: string
	redirect: string
	is_new_user: number
	bind_type: string
}

/** 短信登录可用性
 *  后端 sendSmsCode 恒存在，但短信通道（config/my.php 的 juhe/jisu/ali 三选一）
 *  未配置时会抛「短信服务未配置」。这里按编译期开关控制入口：
 *  - 配置好通道后，在 common/env.ts 把 smsEnabled 置 true 即可放开；
 *  - 未配置时保持关闭，避免用户点击后拿到后端报错。
 *  注意：这不是平台差异，不需要条件编译。
 */
export function canSmsLogin(): boolean {
	return env.smsEnabled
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

/** H5 网页授权是否开放（common/env.ts 的 h5OauthEnabled，发布前需公众号网页授权域名可公网访问） */
export function canH5Oauth(): boolean {
	return env.h5OauthEnabled
}

/** 当前是否在微信内置浏览器打开（仅 H5 有意义，其它端恒 false） */
export function isWechatBrowser(): boolean {
	// #ifdef H5
	const win = window as unknown as { navigator: { userAgent: string } }
	const ua: string = win.navigator.userAgent.toLowerCase()
	return ua.indexOf('micromessenger') >= 0
	// #endif
	return false
}

/** 登录形态判定：平台/浏览器差异只在此收口，页面只按返回值渲染 */
export function getLoginMode(): LoginMode {
	// #ifdef MP-WEIXIN
	return 'mp-weixin'
	// #endif
	// #ifdef H5
	return isWechatBrowser() ? 'h5-wechat' : 'h5-browser'
	// #endif
	return 'unsupported'
}

/** 回跳路径白名单：只接受 /pages/ 开头的站内相对路径（防开放重定向），与后端校验一致 */
function sanitizeRedirect(raw: string): string {
	const v: string = raw.trim()
	if (v.indexOf('/pages/') !== 0) return '/pages/mine/index'
	return v
}

/** 从被拦截路由的 query 取推广人 pid，仅新建账号时后端使用 */
function pickPid(redirect: string): number {
	const idx: number = redirect.indexOf('?')
	if (idx < 0) return 0
	const parts: string[] = redirect.substring(idx + 1).split('&')
	for (let i = 0; i < parts.length; i++) {
		const kv: string[] = parts[i].split('=')
		if (kv[0] === 'pid' && kv.length > 1) {
			const n: number = Number(kv[1])
			if (n > 0) return n
		}
	}
	return 0
}

/** H5 网页授权第一步：取服务端授权地址后整页跳转微信。
 *  返回值只在跳转前有意义（页面随即离开）；失败 reject 由登录页展示 msg 并允许重试。 */
export function startH5Oauth(): Promise<void> {
	// #ifdef H5
	if (!env.h5OauthEnabled) return Promise.reject(new Error('微信登录暂未开放'))
	const redirect: string = sanitizeRedirect(getLoginRedirect())
	const pid: number = pickPid(redirect)
	const params: { redirect: string; pid?: number } = { redirect }
	if (pid > 0) params.pid = pid
	return h5OauthUrl(params).then((res) => {
		setH5OauthState(res.state)
		// uni API 无整页跳转，H5 端直接改 location（静态回调页承接 code/state）
		const win = window as unknown as { location: { href: string } }
		win.location.href = res.auth_url
	})
	// #endif
	return Promise.reject(new Error('当前平台不支持微信网页授权'))
}

/** H5 网页授权第二步：先本地比对 state，再回调后端换 token。
 *  state 单次消费：调用前即清除，失败也需重新走授权（禁止自动重试同一 code）。 */
export function completeH5Oauth(code: string, state: string): Promise<H5OauthResult> {
	// #ifdef H5
	const local: string = getH5OauthState()
	if (local !== '' && local !== state) {
		clearH5OauthState()
		return Promise.reject(new Error('授权已失效，请重新授权'))
	}
	clearH5OauthState()
	return h5OauthLogin({ code, state }).then((res) => {
		clearLoginRedirect()
		return res
	})
	// #endif
	return Promise.reject(new Error('当前平台不支持微信网页授权'))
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
