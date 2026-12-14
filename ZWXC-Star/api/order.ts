/** 统一订单状态域（Order 控制器）：route.php:58 需登录 */
import { post } from '../common/request'

/** 统一订单状态（Order.php queryStatus）：支付结果页轮询用。
 *  后端按订单号前缀分派 vip_order / topic_order / sucai_order（口径同 SucaiOrder::notify），
 *  返回统一结构，前端只认 is_paid / is_unlock。 */
export interface OrderStatus {
	order_no: string
	order_type: 'sucai' | 'topic' | 'vip'
	pay_status: number
	is_paid: number
	is_unlock: number
	access_type?: string
	tips?: string
	title?: string
	sucai_id?: number
	sucai_topic_id?: number
	vip_id?: number
	price?: string
	pay_time?: number
	transaction_id?: string
	create_time?: number
	/** 仅会员单：会员到期时间（秒级） */
	expiretime?: number
}

export function queryOrderStatus(orderNo: string): Promise<OrderStatus> {
	return post<OrderStatus>('Order/queryStatus', {
		data: { order_no: orderNo },
		needAuth: true
	})
}
