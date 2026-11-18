Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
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
						<td class="title" width="100">类型：</td>
						<td>
							<span v-if="form.score_record_type == '1'">签到</span>
							<span v-if="form.score_record_type == '2'">支付解锁</span>
							<span v-if="form.score_record_type == '3'">推荐用户</span>
							<span v-if="form.score_record_type == '4'">开通会员</span>
							<span v-if="form.score_record_type == '5'">积分解锁</span>
							<span v-if="form.score_record_type == '6'">升级会员</span>
							<span v-if="form.score_record_type == '7'">创作者发布</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">获取积分：</td>
						<td>
							{{form.get_score}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">获取时间：</td>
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
			axios.post(base_url+'/ScoreRecord/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
