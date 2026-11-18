Vue.component('Add', {
	template: `
		<el-dialog title="添加" width="600px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="素材ID" prop="sucai_id">
							<select-page v-if="show" url="/SucaiOrder/getSucai_id" :selectval.sync="form.sucai_id"></select-page>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="用户ID" prop="user_id">
							<el-select multiple style="width:100%" v-model="form.user_id" filterable clearable placeholder="请选择用户ID">
								<el-option v-for="(item,i) in user_ids" :key="i" :label="item.key" :value="item.val.toString()"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="金额" prop="sucai_price">
							<el-input  v-model="form.sucai_price" autoComplete="off" clearable  placeholder="请输入金额"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="支付状态" prop="sucai_order_status">
							<el-radio-group v-model="form.sucai_order_status">
								<el-radio :label="0">待支付</el-radio>
								<el-radio :label="1">已支付</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="支付方式" prop="pay_type">
							<el-radio-group v-model="form.pay_type">
								<el-radio :label="1">微信</el-radio>
								<el-radio :label="2">支付宝</el-radio>
							</el-radio-group>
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
	},
	data(){
		return {
			form: {
				sucai_order_no:'',
				sucai_id:'',
				user_id:[],
				sucai_price:'',
				sucai_order_status:0,
				pay_type:1,
				createtime:'',
				paytime:'',
			},
			user_ids:[],
			loading:false,
			rules: {
				sucai_order_no:[
				],
			}
		}
	},
	watch:{
		show(val){
			if(val){
				axios.post(base_url + '/SucaiOrder/getFieldList').then(res => {
					if(res.data.status == 200){
						this.user_ids = res.data.data.user_ids
					}
				})
			}
		}
	},
	methods: {
		open(){
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/SucaiOrder/add',this.form).then(res => {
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
