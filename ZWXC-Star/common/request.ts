/** 全站唯一请求入口（用户约束 1）：全部 POST；成功 status===200；
 *  Authorization: token；101（及 201 且 msg 为鉴权文案）跳登录、102 无权限；X-App-Code=kb/psy；不传 tenant_id。
 */
import { env } from './env'
import { getToken, clearToken, clearUserinfo, recordLoginRedirect } from './storage'
import { clientPlatform } from '../platform/env'
import type { ApiResponse } from '../types/api'
import { API_SUCCESS, API_ERROR, API_UNAUTHORIZED, API_NO_PERMISSION } from '../types/api'

let redirecting = false

/** 后端 JwtAuth.php:19-23 在「缺 token / token 格式错」时返回 status=201（config/my.php:29 errorCode），
 *  并非 101；只有 msg 命中这几条鉴权文案才按未登录处理，其余 201 仍是业务错误（正常 toast）。
 */
const AUTH_FAIL_MSGS: string[] = ['token不能为空', 'token格式错误', 'token失效', '登录过期，请重新打开小程序']

function isAuthFail(status: number, msg: string): boolean {
	if (status === API_UNAUTHORIZED) return true
	// JwtAuth.php:48-51：token 校验失败是 102 +「token失效」，不是 101，也需回登录页
	if (status === API_NO_PERMISSION && msg === 'token失效') return true
	if (status !== API_ERROR) return false
	return AUTH_FAIL_MSGS.indexOf(msg) >= 0
}

function goLogin(): void {
	if (redirecting) return
	redirecting = true
	clearToken()
	clearUserinfo()
	// #ifdef H5
	// H5 授权登录后回跳原页（记录必须在 reLaunch 改写 hash 之前）
	recordLoginRedirect()
	// #endif
	uni.reLaunch({ url: '/pages/login/index' })
	setTimeout(() => { redirecting = false }, 1500)
}

export interface RequestOptions {
	data?: Record<string, unknown>
	needAuth?: boolean
	toastError?: boolean
}

export function post<T>(path: string, options: RequestOptions = {}): Promise<T> {
	const { data = {}, needAuth = false, toastError = true } = options
	const header: Record<string, string> = {
		'Content-Type': 'application/json',
		'X-App-Code': env.appCode,
		'X-Client-Platform': clientPlatform()
	}
	const token = getToken()
	if (needAuth && token) header['Authorization'] = token

	return new Promise<T>((resolve, reject) => {
		uni.request({
			url: env.apiUrl + '/' + path,
			method: 'POST',
			header,
			data,
			timeout: env.timeout,
			success: (res) => {
				const body = res.data as ApiResponse<T>
				if (body.status === API_SUCCESS) {
					resolve(body.data as T)
					return
				}
				if (isAuthFail(body.status, body.msg || '')) {
					goLogin()
					reject(new Error(body.msg || '登录已过期'))
					return
				}
				if (body.status === API_NO_PERMISSION) {
					if (toastError) uni.showToast({ title: body.msg || '无权限访问', icon: 'none' })
					reject(new Error(body.msg || '无权限访问'))
					return
				}
				if (toastError) uni.showToast({ title: body.msg || '请求失败', icon: 'none' })
				reject(new Error(body.msg || '请求失败'))
			},
			fail: (err) => {
				if (toastError) uni.showToast({ title: '网络异常', icon: 'none' })
				reject(err)
			}
		})
	})
}

/** 上传单独通道（multipart）：带 X-App-Code 与 token，不带 tenant_id */
export function upload(filePath: string, formData: Record<string, string> = {}): Promise<string> {
	return new Promise<string>((resolve, reject) => {
		uni.uploadFile({
			url: env.apiUrl + '/Upload/upload',
			filePath,
			name: 'file',
			formData,
			header: { 'X-App-Code': env.appCode, 'X-Client-Platform': clientPlatform(), 'Authorization': getToken() },
			success: (res) => {
				// 后端 Upload/upload 的 data 直接是文件 url 字符串（见 xcwk-server Base.php upload()）
				const body = JSON.parse(res.data) as ApiResponse<string>
				if (body.status === API_SUCCESS && typeof body.data === 'string' && body.data !== '') resolve(body.data)
				else reject(new Error(body.msg || '上传失败'))
			},
			fail: reject
		})
	})
}
