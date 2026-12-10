/** 运营配置域：主题样式 / 小程序 KV 配置 / 轮播 / 分类树 / 文档图标 / 热搜词
 * 路径以 xcwk-server/app/api/route/route.php:16-28 公开路由为准。
 */
import { post } from '../common/request'

/** MyStyle/findDefault（MyStyle.php:14）：my_style_content 是 JSON 字符串 */
export interface MyStyleRow {
	my_style_id?: number
	name?: string
	my_style_content?: string
	content?: string
	is_current_style?: number
}

export function findMyStyle(): Promise<MyStyleRow> {
	return post<MyStyleRow>('MyStyle/findDefault')
}

/** MiniProgram/getMiniprogramConfig（MiniProgram.php:20）：data 为 [{name,data}]，config 为键值表 */
export interface MiniProgramConfigResult {
	data?: Array<{ name: string; data: string }>
	config?: Record<string, string>
}

export function getMiniprogramConfig(): Promise<MiniProgramConfigResult> {
	return post<MiniProgramConfigResult>('MiniProgram/getMiniprogramConfig')
}

/** MiniProgram/getMiniQrcode（MiniProgram.php:44）：未配置小程序时返回空串 + msg
 * 参考源 starwk/xcwk-server/wxapp/pages/my/index.js:241-246 用它取 poster_qrcode。 */
export function getMiniQrcode(params: { scene?: string; page?: string } = {}): Promise<string> {
	return post<string>('MiniProgram/getMiniQrcode', { data: params as unknown as Record<string, unknown>, toastError: false })
}

/** Swiper/findList（Swiper.php:13）：{ data: [...] } */
export interface SwiperItem {
	swiper_id: number
	title?: string
	image: string
	url?: string
	sort?: number
}

export function findSwiperList(): Promise<{ data?: SwiperItem[] }> {
	return post<{ data?: SwiperItem[] }>('Swiper/findList')
}

/** SucaiCat（SucaiCat.php:35 findList / :61 getCatTree）：字段经 mapCat 映射为 sucai_cat_name / sucai_cat_icon */
export interface SucaiCatItem {
	sucai_cat_id: number
	sucai_cat_name: string
	sucai_cat_icon?: string
	pid?: number
	sort?: number
	child?: SucaiCatItem[]
	children?: SucaiCatItem[]
}

export interface CatListParams {
	pid?: number
	limit?: number
	sucai_cat_status?: number
}

export function findCatList(params: CatListParams = {}): Promise<{ data?: SucaiCatItem[]; total?: number }> {
	return post<{ data?: SucaiCatItem[]; total?: number }>('SucaiCat/findList', { data: params as unknown as Record<string, unknown> })
}

export function getCatTree(): Promise<{ data?: SucaiCatItem[] }> {
	return post<{ data?: SucaiCatItem[] }>('SucaiCat/getCatTree')
}

/** DocIcon/findList：文档类型图标 */
export interface DocIconItem {
	doc_icon_id: number
	doc_icon_name?: string
	doc_icon?: string
	ext?: string
}

export function findDocIconList(): Promise<{ data?: DocIconItem[] }> {
	return post<{ data?: DocIconItem[] }>('DocIcon/findList')
}

/** HotKeyword/getTopHotKeyword：热搜词 */
export function getTopHotKeyword(): Promise<{ data?: string[] | Array<{ keyword?: string; name?: string }> }> {
	return post<{ data?: string[] | Array<{ keyword?: string; name?: string }> }>('HotKeyword/getTopHotKeyword')
}
