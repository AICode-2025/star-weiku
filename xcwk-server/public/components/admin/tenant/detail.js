Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">登录名：</td>
						<td>
							{{form.tenant_username}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">实名：</td>
						<td>
							{{form.tenant_realname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">手机号：</td>
						<td>
							{{form.tenant_mobilephone}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">绑定域名：</td>
						<td>
							{{form.tenant_domain}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">头像：</td>
						<td>
							<el-image v-if="form.tenant_headimg" class="table_list_pic" :src="form.tenant_headimg"  :preview-src-list="[form.tenant_headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">有效期：</td>
						<td>
							{{parseTime(form.tenant_expiretime)}}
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
			},
		}
	},
	methods: {
		open(){
			axios.post(base_url+'/Tenant/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
