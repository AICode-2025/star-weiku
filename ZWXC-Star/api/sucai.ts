/** 素材域接口：路径以 route.php 与契约清单为准 */
import { post } from '../common/request'
import type { SucaiItem } from '../types/models'

interface ListParams {
	page?: number
	limit?: number
	type?: string
	cat_id?: number
	keyword?: string
}

interface ListResult {
	list?: SucaiItem[]
	data?: SucaiItem[]
	total?: number
}

export function findList(params: ListParams = {}): Promise<ListResult> {
	return post<ListResult>('Sucai/findList', { data: params as unknown as Record<string, unknown> })
}

export function find(sucaiId: number): Promise<SucaiItem> {
	return post<SucaiItem>('Sucai/find', { data: { sucai_id: sucaiId } })
}

export function getIndexSuggestSucaiList(): Promise<ListResult> {
	return post<ListResult>('Sucai/getIndexSuggestSucaiList')
}
