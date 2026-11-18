Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">订单号：</td>
						<td>
							{{form.order_no}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">订单项目：</td>
						<td>
							{{form.rebate_item}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分润用户：</td>
						<td>
							{{form.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分润用户头像：</td>
						<td>
							<el-image v-if="form.headimg" class="table_list_pic" :src="form.headimg"  :preview-src-list="[form.headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">被分润用户：</td>
						<td>
							{{form.rebate_nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">被分润用户头像：</td>
						<td>
							<el-image v-if="form.rebate_headimg" class="table_list_pic" :src="form.rebate_headimg"  :preview-src-list="[form.rebate_headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分润金额：</td>
						<td>
							{{form.rebate_money}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分润类型：</td>
						<td>
							<span v-if="form.rebate_type == '1'">直推</span>
							<span v-if="form.rebate_type == '2'">间接</span>
							<span v-if="form.rebate_type == '3'">创作者</span>
							<span v-if="form.rebate_type == '4'">创作者VIP分润</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分润时间：</td>
						<td>
							{{parseTime(form.rebate_time)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">租户：</td>
						<td>
							{{form.tenant_id}}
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
			axios.post(base_url+'/RebateRecord/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
