Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">社群名称：</td>
						<td>
							{{form.social_group_name}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">社群图片：</td>
						<td>
							<el-image v-if="form.social_group_pic" class="table_list_pic" :src="form.social_group_pic"  :preview-src-list="[form.social_group_pic]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">社群关键词：</td>
						<td>
							{{form.social_group_keyword}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">社群描述：</td>
						<td>
							<div v-html="form.social_group_desc"></div>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">社群链接：</td>
						<td>
							{{form.social_group_url}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">社群状态：</td>
						<td>
							<span v-if="form.social_group_status == '1'">开启</span>
							<span v-if="form.social_group_status == '0'">关闭</span>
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
			axios.post(base_url+'/SocialGroup/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
