Vue.component('Add', {
	template: `
		<el-dialog title="添加" width="800px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
			<el-tabs v-model="activeName">
				<el-tab-pane style="padding-top:10px"  label="基本信息" name="基本信息">
				<el-row >
					<el-col :span="24">
						<el-form-item label="名称" prop="vip_name">
							<el-input  v-model="form.vip_name" autoComplete="off" clearable  placeholder="请输入名称"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="等级" prop="vip_level">
							<el-input  v-model="form.vip_level" autoComplete="off" clearable  placeholder="请输入等级数字，越大代表等级越高"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="价格" prop="vip_price">
							<el-input  v-model="form.vip_price" autoComplete="off" clearable  placeholder="请输入价格"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="有效期" prop="validity_day">
							<el-input  v-model="form.validity_day" autoComplete="off" clearable  placeholder="请输入会员有效天数"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="免费下载" prop="free_times">
							<el-input  v-model="form.free_times" autoComplete="off" clearable  placeholder="请输入免费下载条数（每天）"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="直推分润" prop="first_distr_rate">
							<el-input  v-model="form.first_distr_rate" autoComplete="off" clearable  placeholder="请输入小于等于1的两位小数"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="被动分润" prop="second_distr_rate">
							<el-input  v-model="form.second_distr_rate" autoComplete="off" clearable  placeholder="请输入小于等于1的两位小数"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="付费折扣" prop="pay_rate">
							<el-input  v-model="form.pay_rate" autoComplete="off" clearable  placeholder="请输入付费折扣，小于等于1的两位小数"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="升级积分" prop="upgrade_condi">
							<el-input  v-model="form.upgrade_condi" autoComplete="off" clearable  placeholder="请输入晋升下一个等级所需的成长值"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="支付奖励积分" prop="bonus_score">
							<el-input  v-model="form.bonus_score" autoComplete="off" clearable  placeholder="请输入支付奖励积分"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				</el-tab-pane>
				<el-tab-pane style="padding-top:10px"  label="扩展信息" name="扩展信息">
				<el-row >
					<el-col :span="24">
						<el-form-item label="会员图标" prop="vip_icon">
							<Upload v-if="show" size="small"  upload_type="1" file_ext="jpg,jpeg,gif,png" file_type="image" :image.sync="form.vip_icon"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="会员介绍" prop="vip_intro">
							<wang-editor v-if="show"  :is_clear="is_clear" :wangcontent.sync="form.vip_intro"></wang-editor>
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
	},
	data(){
		return {
			form: {
				vip_name:'',
				vip_level:'',
				vip_price:'',
				validity_day:'',
				free_times:'',
				first_distr_rate:'',
				second_distr_rate:'',
				pay_rate:'',
				upgrade_condi:'',
				bonus_score:0,
				vip_icon:'',
				vip_intro:'',
				tenant_id:1,
			},
			is_clear:false,
			loading:false,
			activeName:'基本信息',
			rules: {
				vip_level:[
					{pattern:/^[0-9]*$/, message: '等级格式错误'}
				],
				vip_price:[
					{pattern:/(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '价格格式错误'}
				],
				validity_day:[
					{pattern:/^[0-9]*$/, message: '有效期格式错误'}
				],
				free_times:[
					{pattern:/^[0-9]*$/, message: '免费下载格式错误'}
				],
				first_distr_rate:[
					{pattern:/^(?:0\.\d+|[01](?:\.0)?)$/, message: '直推分润格式错误'}
				],
				second_distr_rate:[
					{pattern:/^(?:0\.\d+|[01](?:\.0)?)$/, message: '被动分润格式错误'}
				],
				pay_rate:[
					{pattern:/^(?:0\.\d+|[01](?:\.0)?)$/, message: '付费折扣格式错误'}
				],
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
					axios.post(base_url + '/Vip/add',this.form).then(res => {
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
			this.is_clear = true
		},
	}
})
