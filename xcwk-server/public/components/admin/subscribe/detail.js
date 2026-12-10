Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">被关注用户：</td>
						<td>
							{{form.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">被关注头像：</td>
						<td>
							<el-image v-if="form.headimg" class="table_list_pic" :src="form.headimg"  :preview-src-list="[form.headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">关注用户：</td>
						<td>
							{{form.subscribe_nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">关注头像：</td>
						<td>
							<el-image v-if="form.subscribe_headimg" class="table_list_pic" :src="form.subscribe_headimg"  :preview-src-list="[form.subscribe_headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">关注时间：</td>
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
			axios.post(base_url+'/Subscribe/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
