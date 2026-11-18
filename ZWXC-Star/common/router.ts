/** 路由守卫：uni-app x 用 uni.onBeforeAppRoute（用户约束 4，非 addInterceptor） */
import { getToken } from './storage'
import { isLoginWhitelist } from './const'

function routePath(url: string): string {
	return url.split('?')[0].replace(/^\//, '')
}

/** 注册前置路由守卫；在 App.uvue 的 onLaunch 调用一次 */
export function setupRouteGuard(): void {
	// #ifdef APP || MP-WEIXIN || H5
	uni.onBeforeAppRoute((event: { to?: string; from?: string }) => {
		const to = event.to || ''
		const path = routePath(to)
		if (!path) return true
		if (getToken()) return true
		if (isLoginWhitelist(path)) return true
		if (path.indexOf('pages/login/') === 0) return true
		uni.reLaunch({ url: '/pages/login/index' })
		return false
	})
	// #endif
}

export { routePath }
