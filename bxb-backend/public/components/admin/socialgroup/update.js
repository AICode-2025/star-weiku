Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="800px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="社群名称" prop="social_group_name">
							<el-input  v-model="form.social_group_name" autoComplete="off" clearable  placeholder="请输入社群名称"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="群二维码" prop="social_group_qrcode">
							<Upload v-if="show" size="small"    file_type="image" :image.sync="form.social_group_qrcode"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="社群图片" prop="social_group_pic">
							<Upload v-if="show" size="small"    file_type="image" :image.sync="form.social_group_pic"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="社群关键词" prop="social_group_keyword">
							<Tag v-if="show" :tag_list.sync="form.social_group_keyword"></Tag>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="社群描述" prop="social_group_desc">
							<wang-editor v-if="show"   :wangcontent.sync="form.social_group_desc"></wang-editor>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="社群链接" prop="social_group_url">
							<el-input  v-model="form.social_group_url" autoComplete="off" clearable  placeholder="请输入社群链接"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="社群状态" prop="social_group_status">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.social_group_status"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="创建时间" prop="createtime">
							<el-date-picker value-format="yyyy-MM-dd HH:mm:ss" type="datetime" v-model="form.createtime" clearable placeholder="请输入创建时间"></el-date-picker>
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
				social_group_name:'',
				social_group_qrcode:'',
				social_group_pic:'',
				social_group_keyword:[],
				social_group_desc:'',
				social_group_url:'',
				social_group_status:1,
				createtime:'',
				tenant_id:1,
			},
			loading:false,
			rules: {
				social_group_name:[
					{required: true, message: '社群名称不能为空', trigger: 'blur'},
				],
			}
		}
	},
	methods: {
		open(){
			this.form = this.info
			this.setDefaultVal('social_group_keyword')
			this.form.createtime = parseTime(this.form.createtime)
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/SocialGroup/update',this.form).then(res => {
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
		setDefaultVal(key){
			if(this.form[key] == null || this.form[key] == ''){
				this.form[key] = []
			}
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
