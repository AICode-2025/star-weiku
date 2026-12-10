Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="600px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'150px':'20%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="文档后缀名" prop="doc_ext">
							<el-input  v-model="form.doc_ext" autoComplete="off" clearable  placeholder="请输入文档后缀名"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="23">
						<el-form-item label="图标背景色" prop="doc_icon_color">
							<el-input v-model="form.doc_icon_color" autoComplete="off" clearable placeholder="请输入图标背景色"/>
						</el-form-item>
					</el-col>
					<el-col :span="1">
						<el-color-picker size="small" v-model="form.doc_icon_color"></el-color-picker>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="图标文字" prop="doc_icon_text">
							<el-input  v-model="form.doc_icon_text" autoComplete="off" clearable  placeholder="请输入图标文字"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="23">
						<el-form-item label="图标文字颜色" prop="doc_icon_text_color">
							<el-input v-model="form.doc_icon_text_color" autoComplete="off" clearable placeholder="请输入图标文字颜色"/>
						</el-form-item>
					</el-col>
					<el-col :span="1">
						<el-color-picker size="small" v-model="form.doc_icon_text_color"></el-color-picker>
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
				doc_ext:'',
				doc_icon_color:'',
				doc_icon_text:'',
				doc_icon_text_color:'#FFF',
			},
			loading:false,
			rules: {
				doc_ext:[
					{required: true, message: '文档后缀名不能为空', trigger: 'blur'},
				],
				doc_icon_color:[
					{required: true, message: '图标背景色不能为空', trigger: 'blur'},
				],
				doc_icon_text:[
					{required: true, message: '图标文字不能为空', trigger: 'blur'},
				],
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
					axios.post(base_url + '/DocIcon/update',this.form).then(res => {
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
