/** 统一响应结构（后端 Common.php:87-90：status 为数字，data 原样交业务层） */
export interface ApiResponse<T = unknown> {
	status: number
	msg: string
	data?: T
	token?: string
}

/** 成功码 / 业务错误码 / 登录过期码 / 无权限码（AGENTS.md §5、config/my.php:29-31） */
export const API_SUCCESS = 200
export const API_ERROR = 201
export const API_UNAUTHORIZED = 101
export const API_NO_PERMISSION = 102
