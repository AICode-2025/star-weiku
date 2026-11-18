Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">分类名称：</td>
						<td>
							{{form.sucai_cat_name}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分类图标：</td>
						<td>
							<el-image v-if="form.sucai_cat_icon" class="table_list_pic" :src="form.sucai_cat_icon"  :preview-src-list="[form.sucai_cat_icon]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分类封面：</td>
						<td>
							<el-image v-if="form.sucai_cat_cover" class="table_list_pic" :src="form.sucai_cat_cover"  :preview-src-list="[form.sucai_cat_cover]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">分类排序：</td>
						<td>
							{{form.sucai_cat_sort}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">推荐：</td>
						<td>
							<span v-if="form.is_suggest == '1'">开启</span>
							<span v-if="form.is_suggest == '0'">关闭</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">状态：</td>
						<td>
							<span v-if="form.sucai_cat_status == '1'">开启</span>
							<span v-if="form.sucai_cat_status == '0'">关闭</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">创建时间：</td>
						<td>
							{{parseTime(form.createtime)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">租户ID：</td>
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
			axios.post(base_url+'/SucaiCat/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
