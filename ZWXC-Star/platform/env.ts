/** 端标识：随每个请求上报 X-Client-Platform，供后端二次拒绝 iOS 虚拟内容交易
 *  （AGENTS.md 4.6-24）。取值固定为 ios / android / harmony / mp-weixin / h5。
 *  纯编译期判定，不依赖任何运行时 API，避免 App 端首次请求前取不到设备信息。
 */
export function clientPlatform(): string {
	// #ifdef APP-IOS
	return 'ios'
	// #endif
	// #ifdef APP-ANDROID
	return 'android'
	// #endif
	// #ifdef APP-HARMONY
	return 'harmony'
	// #endif
	// #ifdef MP-WEIXIN
	return 'mp-weixin'
	// #endif
	// #ifdef H5
	return 'h5'
	// #endif
	return 'unknown'
}
