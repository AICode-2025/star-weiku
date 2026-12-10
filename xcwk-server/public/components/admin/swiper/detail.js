Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">图片：</td>
						<td>
							<el-image v-if="form.swiper_image" class="table_list_pic" :src="form.swiper_image"  :preview-src-list="[form.swiper_image]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">跳转类型：</td>
						<td>
							<span v-if="form.swiper_type == '1'">内部页面</span>
							<span v-if="form.swiper_type == '2'">外部链接</span>
							<span v-if="form.swiper_type == '3'">小程序</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">链接地址：</td>
						<td>
							{{form.swiper_url}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">小程序appid：</td>
						<td>
							{{form.swiper_appid}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">状态：</td>
						<td>
							<span v-if="form.swiper_status == '1'">开启</span>
							<span v-if="form.swiper_status == '0'">关闭</span>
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
			axios.post(base_url+'/Swiper/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
