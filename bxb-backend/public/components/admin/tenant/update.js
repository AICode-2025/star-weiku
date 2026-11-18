Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="800px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="用户名" prop="tenant_username">
							<el-input  v-model="form.tenant_username" autoComplete="off" clearable  placeholder="请输入用户名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="登录密码" prop="tenant_password">
							<el-input type="password" v-model="form.tenant_password" autoComplete="off" clearable  placeholder="请输入租户默认用户登陆密码"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row>
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：创建租户的同时将会为您创建一个默认用户，用于登录租户后台。如需更多账号，请前往[系统]->[系统用户]进行添加。</span>
					  </el-form-item>
					</el-col>
				  </el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="实名" prop="tenant_realname">
							<el-input  v-model="form.tenant_realname" autoComplete="off" clearable  placeholder="请输入实名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="手机号" prop="tenant_mobilephone">
							<el-input  v-model="form.tenant_mobilephone" autoComplete="off" clearable  placeholder="请输入手机号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="图标" prop="tenant_headimg">
							<Upload v-if="show" size="small"    file_type="image" :image.sync="form.tenant_headimg"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="有效期" prop="tenant_expiretime">
							<el-date-picker value-format="yyyy-MM-dd HH:mm:ss" type="datetime" v-model="form.tenant_expiretime" clearable placeholder="请输入有效期"></el-date-picker>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="绑定域名" prop="tenant_domain">
							<el-input  v-model="form.tenant_domain" autoComplete="off" clearable  placeholder="请输入绑定域名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row>
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：域名前请勿添加http://或https://</span>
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
				tenant_username:'',
				tenant_realname:'',
				tenant_mobilephone:'',
				tenant_headimg:'',
				tenant_expiretime:'',
				tenant_domain:'',
				createtime:'',
			},
			loading:false,
			rules: {
				tenant_username:[
					{required: true, message: '用户名不能为空', trigger: 'blur'},
				],
				tenant_mobilephone:[
					{pattern:/^1[3456789]\d{9}$/, message: '手机号格式错误'}
				],
				tenant_domain:[
					{pattern:/^([\w\-]+(\.[\w\-]+)*\/)*[\w\-]+(\.[\w\-]+)*\/?(\?([\w\-\.,@?^=%&:\/~\+#]*)+)?/, message: '绑定域名格式错误'}
				],
			}
		}
	},
	methods: {
		open(){
			this.form = this.info
			this.form.tenant_expiretime = parseTime(this.form.tenant_expiretime)
			this.form.createtime = parseTime(this.form.createtime)
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/Tenant/update',this.form).then(res => {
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
