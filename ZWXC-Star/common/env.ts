/** 环境配置：dev/prod 由编译期常量切换
 *  发布前必须确认为 'prod'；本地联调改 'dev'（http://127.0.0.1:8899）
 */
const ENV: 'dev' | 'prod' = 'prod'

export const APP_CODE = {
	kb: 'kb', // 知识付费
	psy: 'psy' // 心理测评
} as const

export type AppCode = keyof typeof APP_CODE

interface EnvConf {
	apiUrl: string
	appCode: AppCode
	timeout: number
	/** 短信登录是否开放：后端短信通道（juhe/jisu/ali 任一）配置并验证通过后置 true */
	smsEnabled: boolean
}

const CONF: Record<'dev' | 'prod', EnvConf> = {
	dev: {
		apiUrl: 'http://127.0.0.1:8899/api',
		appCode: 'kb',
		timeout: 15000,
		smsEnabled: false
	},
	prod: {
		apiUrl: 'https://wx.zhwk.cc/api',
		appCode: 'kb',
		timeout: 15000,
		// 上线前必须确认后端短信通道已配置并实测收到验证码，否则保持 false
		smsEnabled: false
	}
}

export const env: EnvConf = CONF[ENV]
export const isDev = ENV === 'dev'
