Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="600px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="提现编号" prop="withdraw_apply_no">
							<el-input  v-model="form.withdraw_apply_no" autoComplete="off" clearable  placeholder="请输入提现编号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="用户" prop="user_id">
							<el-input  v-model="form.user_id" autoComplete="off" clearable  placeholder="请输入用户"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="微信姓名" prop="wx_realname">
							<el-input  v-model="form.wx_realname" autoComplete="off" clearable  placeholder="请输入微信姓名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="支付宝账号" prop="alipay_account">
							<el-input  v-model="form.alipay_account" autoComplete="off" clearable  placeholder="请输入支付宝账号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="支付宝姓名" prop="ali_realname">
							<el-input  v-model="form.ali_realname" autoComplete="off" clearable  placeholder="请输入支付宝姓名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="申请金额" prop="apply_money">
							<el-input  v-model="form.apply_money" autoComplete="off" clearable  placeholder="请输入申请金额"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="实到金额" prop="real_money">
							<el-input  v-model="form.real_money" autoComplete="off" clearable  placeholder="请输入实到金额"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="提现方式" prop="pay_type">
							<el-radio-group v-model="form.pay_type">
								<el-radio :label="1">微信</el-radio>
								<el-radio :label="2">支付宝</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="状态" prop="pay_status">
							<el-radio-group v-model="form.pay_status">
								<el-radio :label="1">已提现</el-radio>
								<el-radio :label="0">待审核</el-radio>
								<el-radio :label="2">已拒绝</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="申请时间" prop="createtime">
							<el-date-picker value-format="yyyy-MM-dd HH:mm:ss" type="datetime" v-model="form.createtime" clearable placeholder="请输入申请时间"></el-date-picker>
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
				withdraw_apply_no:'',
				user_id:'',
				wx_realname:'',
				alipay_account:'',
				ali_realname:'',
				apply_money:'',
				real_money:'',
				pay_type:1,
				pay_status:0,
				createtime:'',
				updatetime:'',
				tenant_id:1,
			},
			loading:false,
			rules: {
				apply_money:[
					{pattern:/(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '申请金额格式错误'}
				],
				real_money:[
					{pattern:/(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '实到金额格式错误'}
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
					axios.post(base_url + '/WithdrawApply/update',this.form).then(res => {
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
