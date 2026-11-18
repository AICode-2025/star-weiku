Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">文档后缀名：</td>
						<td>
							{{form.doc_ext}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">图标背景色：</td>
						<td>
							{{form.doc_icon_color}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">图标文字：</td>
						<td>
							{{form.doc_icon_text}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">图标文字颜色：</td>
						<td>
							{{form.doc_icon_text_color}}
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
			axios.post(base_url+'/DocIcon/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
