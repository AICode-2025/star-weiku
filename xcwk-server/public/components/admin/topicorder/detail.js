Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">订单编号：</td>
						<td>
							{{form.topic_order_no}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">专题：</td>
						<td>
							{{form.sucai_topic_title}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">用户：</td>
						<td>
							{{form.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">订单价格(积分)：</td>
						<td>
							{{form.topic_order_price}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">解锁方式：</td>
						<td>
							<span v-if="form.pay_type == '1'">微信支付</span>
							<span v-if="form.pay_type == '2'">支付宝支付</span>
							<span v-if="form.pay_type == '3'">积分兑换</span>
							<span v-if="form.pay_type == '4'">其他方式</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">解锁状态：</td>
						<td>
							<span v-if="form.pay_status == '1'">已支付</span>
							<span v-if="form.pay_status == '0'">待支付</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">创建时间：</td>
						<td>
							{{parseTime(form.createtime)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">解锁时间：</td>
						<td>
							{{parseTime(form.paytime)}}
						</td>
					</tr>
				</tbody>
			</table>
		</el-dialog>
	`
	,
	props: {
		show: {
			type: Boolean,
			default: true
		},
		size: {
			type: String,
			default: 'mini'
		},
		info: {
			type: Object,
		},
	},
	data() {
		return {
			form:{
			},
		}
	},
	methods: {
		open(){
			axios.post(base_url+'/TopicOrder/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
