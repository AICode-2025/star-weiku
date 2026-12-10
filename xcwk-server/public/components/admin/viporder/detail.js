Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">订单号：</td>
						<td>
							{{form.vip_order_no}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">会员等级：</td>
						<td>
							{{form.vip.vip_name}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付金额：</td>
						<td>
							{{form.vip_order_price}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">头像：</td>
						<td>
							<el-image v-if="form.user.headimg" class="table_list_pic" :src="form.user.headimg"  :preview-src-list="[form.user.headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">昵称：</td>
						<td>
							{{form.user.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付方式：</td>
						<td>
							<span v-if="form.pay_type == '1'">微信</span>
							<span v-if="form.pay_type == '2'">支付宝</span>
							<span v-if="form.pay_type == '3'">积分</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付状态：</td>
						<td>
							<span v-if="form.pay_status == '1'">已支付</span>
							<span v-if="form.pay_status == '0'">待支付</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付时间：</td>
						<td>
							{{parseTime(form.pay_time)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">创建时间：</td>
						<td>
							{{parseTime(form.createtime)}}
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
				vip:{},
				user:{},
			},
		}
	},
	methods: {
		open(){
			axios.post(base_url+'/VipOrder/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
