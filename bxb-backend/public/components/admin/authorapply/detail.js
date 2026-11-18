Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">申请人：</td>
						<td>
							{{form.user.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">头像：</td>
						<td>
							<el-image v-if="form.user.headimg" class="table_list_pic" :src="form.user.headimg"  :preview-src-list="[form.user.headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">手机：</td>
						<td>
							{{form.mobilephone}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">状态：</td>
						<td>
							<span v-if="form.author_apply_status == '1'">通过</span>
							<span v-if="form.author_apply_status == '0'">待审核</span>
							<span v-if="form.author_apply_status == '2'">拒绝</span>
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
			axios.post(base_url+'/AuthorApply/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
