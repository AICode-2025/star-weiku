/** 全局登录态：token、用户信息、会员态。持久化手写（计划 §三.5） */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getToken, setToken, clearToken, getUserinfo, setUserinfo, clearUserinfo } from '../common/storage'
import type { UserInfo } from '../types/models'

export const useUserStore = defineStore('user', () => {
	const token = ref<string>('')
	const userinfo = ref<UserInfo | null>(null)

	function hydrate(): void {
		token.value = getToken()
		userinfo.value = getUserinfo<UserInfo>()
	}

	function setLogin(t: string, info: UserInfo | null): void {
		token.value = t
		setToken(t)
		if (info) {
			userinfo.value = info
			setUserinfo(info)
		}
	}

	function updateUser(info: UserInfo): void {
		userinfo.value = info
		setUserinfo(info)
	}

	function logout(): void {
		token.value = ''
		userinfo.value = null
		clearToken()
		clearUserinfo()
	}

	const isLogin = computed(() => token.value !== '')
	const isVip = computed(() => !!userinfo.value && Number((userinfo.value as Record<string, unknown>)['is_vip']) === 1)

	return { token, userinfo, isLogin, isVip, hydrate, setLogin, updateUser, logout }
})
