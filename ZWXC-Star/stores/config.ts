/** 全局配置：应用编码、站点配置、iOS 禁售开关（无 tenant_id） */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { env, APP_CODE, type AppCode } from '../common/env'

export const useConfigStore = defineStore('config', () => {
	const appCode = ref<AppCode>(env.appCode)
	const siteName = ref<string>('变现宝')
	const canSellVirtual = ref<boolean>(true)

	function setAppCode(code: AppCode): void {
		appCode.value = code
	}
	function setCanSell(v: boolean): void {
		canSellVirtual.value = v
	}

	return { appCode, siteName, canSellVirtual, setAppCode, setCanSell, APP_CODE }
})
