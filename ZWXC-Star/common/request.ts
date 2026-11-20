/** 全站唯一请求入口（用户约束 1）：全部 POST；成功 status===200；
 *  Authorization: token；101 跳登录、102 无权限；X-App-Code=kb/psy；不传 tenant_id。
 */
import { env } from './env'
import { getToken, clearToken, clearUserinfo } from './storage'
import { clientPlatform } from '../platform/env'
import type { ApiResponse } from '../types/api'
import { API_SUCCESS, API_UNAUTHORIZED, API_NO_PERMISSION } from '../types/api'

let redirecting = false

function goLogin(): void {
	if (redirecting) return
	redirecting = true
	clearToken()
	clearUserinfo()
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
				if (body.status === API_UNAUTHORIZED) {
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
				// 后端 Upload/upload 的 data 直接是文件 url 字符串（见 bxb-backend Base.php upload()）
				const body = JSON.parse(res.data) as ApiResponse<string>
				if (body.status === API_SUCCESS && typeof body.data === 'string' && body.data !== '') resolve(body.data)
				else reject(new Error(body.msg || '上传失败'))
			},
			fail: reject
		})
	})
}
