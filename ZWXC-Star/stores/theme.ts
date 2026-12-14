/** 主题运行时：把后端 myStyle（JSON 字符串）与 miniprogram KV 拉平成一个只读键值表。
 * 设计要点：键名不做 TS 枚举（参考源字段极多且后台可增减），页面按字典键取值，
 * 缺失时回落到 tokens.css 静态令牌，保证「后端没配也不白屏」。
 * 接口：MyStyle/findDefault（MyStyle.php:14）、MiniProgram/getMiniprogramConfig（MiniProgram.php:20）
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { findMyStyle } from '../api/myStyle'
import { getMiniprogramConfig } from '../api/miniProgram'
import { env } from '../common/env'

type StyleMap = Record<string, string>

function toMap(raw: unknown): StyleMap {
	const out: StyleMap = {}
	if (!raw) return out
	if (typeof raw === 'string') {
		try {
			const obj = JSON.parse(raw) as Record<string, unknown>
			for (const k in obj) { const v = obj[k]; if (v !== null && v !== undefined) out[k] = String(v) }
		} catch (e) {
			return out
		}
		return out
	}
	if (typeof raw === 'object') {
		const obj = raw as Record<string, unknown>
		for (const k in obj) { const v = obj[k]; if (v !== null && v !== undefined) out[k] = String(v) }
	}
	return out
}

/** 图片地址补全：后台存相对路径时拼上站点根（与 token 无关，站点根由 env 分发配置派生） */
export function assetUrl(url: string): string {
	if (!url) return ''
	if (url.indexOf('http') === 0 || url.indexOf('//') === 0 || url.indexOf('data:') === 0) return url
	const root = env.siteRoot
	return root + (url.charAt(0) === '/' ? url : '/' + url)
}

export const useThemeStore = defineStore('theme', () => {
	const styleMap = ref<StyleMap>({})
	const mpMap = ref<StyleMap>({})
	const loaded = ref<boolean>(false)
	const loading = ref<boolean>(false)

	/** 原始样式键值（myStyle.*） */
	function s(key: string, fallback = ''): string {
		const v = styleMap.value[key]
		return v !== undefined && v !== '' ? v : fallback
	}
	/** 图片类 myStyle 键，自动补全域名 */
	function img(key: string, fallback = ''): string {
		return assetUrl(s(key, fallback))
	}
	/** 样式色值兜底：myStyle 给值就用，否则用 tokens.css 变量名 */
	function color(key: string, fallbackVar: string): string {
		const v = styleMap.value[key]
		return v !== undefined && v !== '' ? v : fallbackVar
	}
	/** 小程序 KV（miniprogramConfig.*），参考源常用于开关与模板号 */
	function mp(key: string, fallback = ''): string {
		const v = mpMap.value[key]
		return v !== undefined && v !== '' ? v : fallback
	}
	function mpNum(key: string, fallback = 0): number {
		const v = Number(mpMap.value[key])
		return isNaN(v) ? fallback : v
	}
	function mpBool(key: string, fallback = false): boolean {
		const v = mpMap.value[key]
		if (v === undefined || v === '') return fallback
		return v === '1' || v === 'true'
	}

	/** 一次性加载：两个公开接口并发，任一失败不阻塞另一项 */
	async function load(force = false): Promise<void> {
		if (loading.value) return
		if (loaded.value && !force) return
		loading.value = true
		try {
			const [styleRes, mpRes] = await Promise.all([
				findMyStyle().catch(() => null),
				getMiniprogramConfig().catch(() => null)
			])
			if (styleRes) styleMap.value = toMap(styleRes.my_style_content || styleRes.content || '{}')
			if (mpRes) mpMap.value = mpRes.config ? toMap(mpRes.config) : toMapList(mpRes.data)
			loaded.value = true
		} finally {
			loading.value = false
		}
	}

	function toMapList(list?: Array<{ name: string; data: string }>): StyleMap {
		const out: StyleMap = {}
		if (!list) return out
		for (const row of list) { if (row && row.name) out[row.name] = String(row.data) }
		return out
	}

	const ready = computed<boolean>(() => loaded.value)
	const all = computed<StyleMap>(() => styleMap.value)

	return { styleMap, mpMap, loaded, loading, ready, all, s, img, color, mp, mpNum, mpBool, load }
})
