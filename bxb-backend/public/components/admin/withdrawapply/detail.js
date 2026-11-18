Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">提现编号：</td>
						<td>
							{{form.withdraw_apply_no}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">申请人：</td>
						<td>
							{{form.user.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">微信姓名：</td>
						<td>
							{{form.user.wx_realname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付宝账号：</td>
						<td>
							{{form.alipay_account}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付宝姓名：</td>
						<td>
							{{form.ali_realname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">申请金额：</td>
						<td>
							{{form.apply_money}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">实到金额：</td>
						<td>
							{{form.real_money}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">提现方式：</td>
						<td>
							<span v-if="form.pay_type == '1'">微信</span>
							<span v-if="form.pay_type == '2'">支付宝</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">状态：</td>
						<td>
							<span v-if="form.pay_status == '1'">已提现</span>
							<span v-if="form.pay_status == '0'">待审核</span>
							<span v-if="form.pay_status == '2'">已拒绝</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">申请时间：</td>
						<td>
							{{parseTime(form.createtime)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">审核时间：</td>
						<td>
							{{parseTime(form.updatetime)}}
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
				user:{},
			},
		}
	},
	methods: {
		open(){
			axios.post(base_url+'/WithdrawApply/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
