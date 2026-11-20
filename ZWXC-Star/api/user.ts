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

/** 查他人主页信息（公开，route.php:10 → User.php:390 `find()`）：参数 user_id。
 *  后端只返回 user_id/nickname/headimg/user_sign/user_background/is_author/is_spread/vip_id/expiretime/create_time，
 *  且额外附一份 `userinfo` 自引用。参考源 pages/resource/userpage 就是用这个接口拿 friend。 */
export function findUser(userId: number): Promise<UserInfo> {
	return post<UserInfo>('User/find', { data: { user_id: userId }, toastError: false })
}

/** 积分升级会员（需登录，route.php:43 → User.php:516）：参数名 vip_id */
export function upgradeUser(vipId: number): Promise<unknown> {
	return post<unknown>('User/upgradeUser', { data: { vip_id: vipId }, needAuth: true })
}

/** 发送短信验证码（公开，route.php:12 → User.php:197）：参数 mobile。
 *  注意 User.php:235 sendSmsByService 在通道未配置时抛「短信服务未配置」。 */
export function sendSmsCode(mobile: string): Promise<{ expire_in?: number }> {
	return post<{ expire_in?: number }>('User/sendSmsCode', { data: { mobile } })
}

/** 扫码绑定：把当前微信 openid 绑到账号密码登录的 web 账号（公开，route.php:10 → User.php:62）。
 *  参考源 pages/common/bind 用 scene=username&password 调本接口，成功后写 token + userinfo。 */
export function qrcodeBind(params: { username: string; password: string; code?: string; nickname?: string; headimg?: string; sex?: number; district?: string; pid?: number }): Promise<{ info: UserInfo | null; token: string }> {
	return post<UserPayload>('User/qrcodeBind', { data: params as unknown as Record<string, unknown> }).then(normalizeUser)
}

/** 扫码绑定状态上报（公开，route.php:11 → User.php:138） */
export function updateQrcodeBindStatus(params: { username: string; status: number }): Promise<unknown> {
	return post<unknown>('User/updateQrcodeBindStatus', { data: params as unknown as Record<string, unknown> })
}

/** 扫码登录状态上报（公开，route.php:11 → User.php:123） */
export function updateQrcodeLoginStatus(params: { token: string; status: number }): Promise<unknown> {
	return post<unknown>('User/updateQrcodeLoginStatus', { data: params as unknown as Record<string, unknown> })
}

/** 保存个人资料（需登录，route.php:42 → User.php:215）：nickname / headimg / user_sign / user_background / sex */
export function saveProfile(params: Partial<Pick<UserInfo, 'nickname' | 'headimg' | 'user_sign' | 'user_background'>> & { sex?: number }): Promise<unknown> {
	return post<unknown>('User/saveProfile', { data: params as unknown as Record<string, unknown>, needAuth: true })
}
