Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="600px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="卡密" prop="vip_card_no">
							<el-input  v-model="form.vip_card_no" autoComplete="off" clearable  placeholder="请输入卡密"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="会员等级" prop="vip_id">
							<el-select   style="width:100%" v-model="form.vip_id" filterable clearable placeholder="请选择会员等级">
								<el-option v-for="(item,i) in vip_ids" :key="i" :label="item.key" :value="item.val"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="激活用户" prop="user_id">
							<el-input  v-model="form.user_id" autoComplete="off" clearable  placeholder="请输入激活用户"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="激活状态" prop="vip_card_status">
							<el-radio-group v-model="form.vip_card_status">
								<el-radio :label="1">已激活</el-radio>
								<el-radio :label="0">未激活</el-radio>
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
		info: {
			type: Object,
		},
	},
	data(){
		return {
			form: {
				vip_card_no:'',
				vip_id:'',
				user_id:'',
				vip_card_status:0,
				active_time:'',
				tenant_id:1,
			},
			vip_ids:[],
			loading:false,
			rules: {
				vip_card_no:[
					{required: true, message: '卡密不能为空', trigger: ''},
				],
			}
		}
	},
	watch:{
		show(val){
			if(val){
				axios.post(base_url + '/VipCard/getFieldList').then(res => {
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
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/VipCard/update',this.form).then(res => {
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
