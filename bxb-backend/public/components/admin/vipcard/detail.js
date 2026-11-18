Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">卡密：</td>
						<td>
							{{form.vip_card_no}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">会员等级：</td>
						<td>
							{{form.vip.vip_name}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">头像：</td>
						<td>
							<el-image v-if="form.headimg" class="table_list_pic" :src="form.headimg"  :preview-src-list="[form.headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">昵称：</td>
						<td>
							{{form.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">生成时间：</td>
						<td>
							{{parseTime(form.createtime)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">激活状态：</td>
						<td>
							<span v-if="form.vip_card_status == '1'">已激活</span>
							<span v-if="form.vip_card_status == '0'">未激活</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">激活时间：</td>
						<td>
							{{parseTime(form.active_time)}}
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
			axios.post(base_url+'/VipCard/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
