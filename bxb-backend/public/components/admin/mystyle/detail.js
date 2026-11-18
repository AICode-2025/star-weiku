Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">名称：</td>
						<td>
							{{form.my_style_name}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">展示图：</td>
						<td>
							<el-image v-if="form.my_style_img" class="table_list_pic" :src="form.my_style_img"  :preview-src-list="[form.my_style_img]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">是否为当前样式：</td>
						<td>
							<span v-if="form.is_current_style == '1'">开启</span>
							<span v-if="form.is_current_style == '0'">关闭</span>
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
			axios.post(base_url+'/MyStyle/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
