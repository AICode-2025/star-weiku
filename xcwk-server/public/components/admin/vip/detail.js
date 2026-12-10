Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="800px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">名称：</td>
						<td>
							{{form.vip_name}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">等级：</td>
						<td>
							{{form.vip_level}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">价格：</td>
						<td>
							{{form.vip_price}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">有效期：</td>
						<td>
							{{form.validity_day}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">免费下载：</td>
						<td>
							{{form.free_times}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">直推分润：</td>
						<td>
							{{form.first_distr_rate}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">被动分润：</td>
						<td>
							{{form.second_distr_rate}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">付费折扣：</td>
						<td>
							{{form.pay_rate}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">升级积分：</td>
						<td>
							{{form.upgrade_condi}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付奖励积分：</td>
						<td>
							{{form.bonus_score}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">会员图标：</td>
						<td>
							<el-image v-if="form.vip_icon" class="table_list_pic" :src="form.vip_icon"  :preview-src-list="[form.vip_icon]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">会员介绍：</td>
						<td>
							<div v-html="form.vip_intro"></div>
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
			axios.post(base_url+'/Vip/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
