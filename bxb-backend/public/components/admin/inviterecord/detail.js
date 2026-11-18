Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">素材：</td>
						<td>
							{{form.sucai_content}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">昵称：</td>
						<td>
							{{form.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">头像：</td>
						<td>
							<el-image v-if="form.headimg" class="table_list_pic" :src="form.headimg"  :preview-src-list="[form.headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">助力用户昵称：</td>
						<td>
							{{form.help_nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">助力用户头像：</td>
						<td>
							<el-image v-if="form.help_headimg" class="table_list_pic" :src="form.help_headimg"  :preview-src-list="[form.help_headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">助力时间：</td>
						<td>
							{{parseTime(form.create_time)}}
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
			axios.post(base_url+'/InviteRecord/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
