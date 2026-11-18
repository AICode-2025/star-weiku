Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="600px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="订单号" prop="order_no">
							<el-input  v-model="form.order_no" autoComplete="off" clearable  placeholder="请输入订单号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="订单项目" prop="rebate_item">
							<el-input  v-model="form.rebate_item" autoComplete="off" clearable  placeholder="请输入订单项目"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="分润用户" prop="user_id">
							<select-page v-if="show" url="/RebateRecord/getUser_id" :selectval.sync="form.user_id"></select-page>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="被分润用户" prop="rebate_user_id">
							<select-page v-if="show" url="/RebateRecord/getRebate_user_id" :selectval.sync="form.rebate_user_id"></select-page>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="分润金额" prop="rebate_money">
							<el-input  v-model="form.rebate_money" autoComplete="off" clearable  placeholder="请输入分润金额"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="分润类型" prop="rebate_type">
							<el-radio-group v-model="form.rebate_type">
								<el-radio :label="1">直推</el-radio>
								<el-radio :label="2">间接</el-radio>
								<el-radio :label="3">创作者</el-radio>
								<el-radio :label="4">创作者VIP分润</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="分润时间" prop="rebate_time">
							<el-date-picker value-format="yyyy-MM-dd HH:mm:ss" type="datetime" v-model="form.rebate_time" clearable placeholder="请输入分润时间"></el-date-picker>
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
				order_no:'',
				rebate_item:'',
				rebate_money:'',
				rebate_type:1,
				rebate_time:'',
				tenant_id:'',
			},
			loading:false,
			rules: {
			}
		}
	},
	methods: {
		open(){
			this.form = this.info
			if(this.info.pid == '0' ){
				this.$delete(this.info,'pid')
			}
			if(this.info.pid == '0' ){
				this.$delete(this.info,'pid')
			}
			this.form.rebate_time = parseTime(this.form.rebate_time)
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/RebateRecord/update',this.form).then(res => {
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
