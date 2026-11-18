Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="600px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="用户" prop="user_id">
							<el-input  v-model="form.user_id" autoComplete="off" clearable  placeholder="请输入用户"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="类型" prop="score_record_type">
							<el-radio-group v-model="form.score_record_type">
								<el-radio :label="1">签到</el-radio>
								<el-radio :label="2">支付解锁</el-radio>
								<el-radio :label="3">推荐用户</el-radio>
								<el-radio :label="4">开通会员</el-radio>
								<el-radio :label="5">积分解锁</el-radio>
								<el-radio :label="6">升级会员</el-radio>
								<el-radio :label="7">创作者发布</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="素材" prop="sucai_id">
							<select-page v-if="show" url="/ScoreRecord/getSucai_id" :selectval.sync="form.sucai_id"></select-page>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="会员" prop="vip_id">
							<select-page v-if="show" url="/ScoreRecord/getVip_id" :selectval.sync="form.vip_id"></select-page>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="获取积分" prop="get_score">
							<el-input  v-model="form.get_score" autoComplete="off" clearable  placeholder="请输入获取积分"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="获取时间" prop="createtime">
							<el-date-picker value-format="yyyy-MM-dd HH:mm:ss" type="datetime" v-model="form.createtime" clearable placeholder="请输入获取时间"></el-date-picker>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="推荐用户" prop="invite_user_id">
							<select-page v-if="show" url="/ScoreRecord/getInvite_user_id" :selectval.sync="form.invite_user_id"></select-page>
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
			<div slot="footer" class="dialog-footer">
				<el-button :size="size" :loading="loading" type="primary" @click="submit" >
					<span v-if="!loading">确 定</span>
					<span v-else>提 交 中...</span>
				</el-button>
				<el-button :size="size" @click="closeForm">取 消</el-button>
			</div>
		</el-dialog>
	`
	,
	components:{
	},
	props: {
		show: {
			type: Boolean,
			default: false
		},
		size: {
			type: String,
			default: 'small'
		},
		info: {
			type: Object,
		},
	},
	data(){
		return {
			form: {
				user_id:'',
				score_record_type:1,
				sucai_id:'',
				vip_id:'',
				get_score:'',
				createtime:'',
				invite_user_id:'',
				tenant_id:1,
			},
			loading:false,
			rules: {
				get_score:[
					{pattern:/^[0-9]*$/, message: '获取积分格式错误'}
				],
			}
		}
	},
	methods: {
		open(){
			this.form = this.info
			this.form.createtime = parseTime(this.form.createtime)
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/ScoreRecord/update',this.form).then(res => {
						if(res.data.status == 200){
							this.$message({message: res.data.msg, type: 'success'})
							this.$emit('refesh_list')
							this.closeForm()
						}else{
							this.loading = false
							this.$message.error(res.data.msg)
						}
					}).catch(()=>{
						this.loading = false
					})
				}
			})
		},
		closeForm(){
			this.$emit('update:show', false)
			this.loading = false
			if (this.$refs['form']!==undefined) {
				this.$refs['form'].resetFields()
			}
		},
	}
})
