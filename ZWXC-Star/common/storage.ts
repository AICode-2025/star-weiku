/** 本地存储统一入口：键名固定 token / userinfo（AGENTS.md §5） */
const K_TOKEN = 'token'
const K_USERINFO = 'userinfo'

export function getToken(): string {
	return uni.getStorageSync<string>(K_TOKEN) || ''
}
export function setToken(token: string): void {
	uni.setStorageSync(K_TOKEN, token)
}
export function clearToken(): void {
	uni.removeStorageSync(K_TOKEN)
}
export function getUserinfo<T>(): T | null {
	return uni.getStorageSync<T>(K_USERINFO) || null
}
export function setUserinfo<T>(info: T): void {
	uni.setStorageSync(K_USERINFO, info)
}
export function clearUserinfo(): void {
	uni.removeStorageSync(K_USERINFO)
}
