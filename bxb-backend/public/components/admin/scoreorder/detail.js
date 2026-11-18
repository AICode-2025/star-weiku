Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">解锁素材：</td>
						<td>
							{{form.sucai.sucai_content}}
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
						<td class="title" width="100">消耗积分：</td>
						<td>
							{{form.sucai_score}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">兑换时间：</td>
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
				sucai:{},
				user:{},
			},
		}
	},
	methods: {
		open(){
			axios.post(base_url+'/ScoreOrder/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
