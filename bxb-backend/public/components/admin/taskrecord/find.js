Vue.component('Find', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">素材ID：</td>
						<td>
							{{form.sucai_id}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">激励视频：</td>
						<td>
							<span v-if="form.is_finish_video == '1'">已完成</span>
							<span v-if="form.is_finish_video == '0'">未完成</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">助力：</td>
						<td>
							<span v-if="form.is_finish_invite == '1'">已完成</span>
							<span v-if="form.is_finish_invite == '0'">未完成</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">任务状态：</td>
						<td>
							<span v-if="form.is_finish == '1'">已完成</span>
							<span v-if="form.is_finish == '0'">未完成</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">用户ID：</td>
						<td>
							{{form.user_id}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">昵称：</td>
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
						<td class="title" width="100">完成时间：</td>
						<td>
							{{parseTime(form.finish_time)}}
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
			axios.post(base_url+'/TaskRecord/find',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
