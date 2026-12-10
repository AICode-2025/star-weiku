Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="800px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
			<el-tabs v-model="activeName">
				<el-tab-pane style="padding-top:10px"  label="基本信息" name="基本信息">
				<el-row >
					<el-col :span="24">
						<el-form-item label="登录名" prop="username">
							<el-input  v-model="form.username" autoComplete="off" clearable  placeholder="请输入登录名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="昵称" prop="nickname">
							<el-input  v-model="form.nickname" autoComplete="off" clearable  placeholder="请输入昵称"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="头像" prop="headimg">
							<Upload v-if="show" size="small"   file_ext="jpg,jpeg,gif,png" file_type="image" :image.sync="form.headimg"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="微信号" prop="wechat">
							<el-input  v-model="form.wechat" autoComplete="off" clearable  placeholder="请输入微信号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="实名" prop="realname">
							<el-input  v-model="form.realname" autoComplete="off" clearable  placeholder="请输入实名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="推广员" prop="is_spread">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_spread"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="手机号" prop="mobilephone">
							<el-input  v-model="form.mobilephone" autoComplete="off" clearable  placeholder="请输入手机号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="创作者" prop="is_author">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_author"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="免审" prop="is_author_verify">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_author_verify"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="虚拟创作者" prop="is_virtual_author">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_virtual_author"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="会员" prop="vip_id">
							<el-select   style="width:100%" v-model="form.vip_id" filterable clearable placeholder="请选择会员">
								<el-option v-for="(item,i) in vip_ids" :key="i" :label="item.key" :value="item.val"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="到期时间" prop="expiretime">
							<el-date-picker value-format="yyyy-MM-dd HH:mm:ss" type="datetime" v-model="form.expiretime" clearable placeholder="请输入到期时间"></el-date-picker>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="成长值" prop="user_score">
							<el-input  v-model="form.user_score" autoComplete="off" clearable  placeholder="请输入成长值"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				</el-tab-pane>
				<el-tab-pane style="padding-top:10px"  label="支付信息" name="支付信息">
				<el-row >
					<el-col :span="24">
						<el-form-item label="支付宝账号" prop="alipay_account">
							<el-input  v-model="form.alipay_account" autoComplete="off" clearable  placeholder="请输入支付宝账号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="支付宝收款码" prop="alipay_qrcode">
							<Upload v-if="show" size="small"   file_ext="gif,png,jpeg,jpg" file_type="image" :image.sync="form.alipay_qrcode"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="余额" prop="money">
							<el-input  v-model="form.money" autoComplete="off" clearable  placeholder="请输入余额"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				</el-tab-pane>
				<el-tab-pane style="padding-top:10px"  label="扩展信息" name="扩展信息">
				<el-row >
					<el-col :span="24">
						<el-form-item label="个性签名" prop="user_sign">
							<el-input  type="textarea" autoComplete="off" v-model="form.user_sign"  :autosize="{ minRows: 2, maxRows: 4}" clearable placeholder="请输入您的个性签名"/>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="主页顶图" prop="user_background">
							<Upload v-if="show" size="small"    file_type="image" :image.sync="form.user_background"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				</el-tab-pane>
			</el-tabs>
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
				username:'',
				nickname:'',
				headimg:'',
				wechat:'',
				openid:'',
				realname:'',
				alipay_account:'',
				alipay_qrcode:'',
				is_spread:0,
				mobilephone:'',
				is_author:0,
				is_author_verify:0,
				is_virtual_author:0,
				createtime:'',
				updatetime:'',
				vip_id:0,
				expiretime:'',
				user_score:'0',
				pid:0,
				money:'',
				user_sign:'',
				user_background:'',
			},
			vip_ids:[],
			loading:false,
			activeName:'基本信息',
			rules: {
				mobilephone:[
					{pattern:/^1[3456789]\d{9}$/, message: '手机号格式错误'}
				],
				user_score:[
					{pattern:/^[0-9]*$/, message: '成长值格式错误'}
				],
				money:[
					{pattern:/(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '余额格式错误'}
				],
			}
		}
	},
	watch:{
		show(val){
			if(val){
				axios.post(base_url + '/User/getFieldList').then(res => {
					if(res.data.status == 200){
						this.vip_ids = res.data.data.vip_ids
					}
				})
			}
		}
	},
	methods: {
		open(){
			this.form = this.info
			this.form.createtime = parseTime(this.form.createtime)
			this.form.expiretime = parseTime(this.form.expiretime)
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/User/update',this.form).then(res => {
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
