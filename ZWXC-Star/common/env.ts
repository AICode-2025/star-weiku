/** 环境配置：dev/prod 由编译期常量切换（用户约束：dev=http://127.0.0.1:8899） */
const ENV: 'dev' | 'prod' = 'dev'

export const APP_CODE = {
	kb: 'kb', // 知识付费
	psy: 'psy' // 心理测评
} as const

export type AppCode = keyof typeof APP_CODE

interface EnvConf {
	apiUrl: string
	appCode: AppCode
	timeout: number
}

const CONF: Record<'dev' | 'prod', EnvConf> = {
	dev: {
		apiUrl: 'http://127.0.0.1:8899/api',
		appCode: 'kb',
		timeout: 15000
	},
	prod: {
		apiUrl: 'https://wx.zhwk.cc/api',
		appCode: 'kb',
		timeout: 15000
	}
}

export const env: EnvConf = CONF[ENV]
export const isDev = ENV === 'dev'
