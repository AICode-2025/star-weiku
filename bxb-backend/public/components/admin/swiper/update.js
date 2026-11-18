Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="600px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="图片" prop="swiper_image">
							<Upload v-if="show" size="small"    file_type="image" :image.sync="form.swiper_image"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
				  <el-col :span="24">
					<el-form-item label="">
					  <span class="tip-text">图片长宽比例 2.75 : 1</span>
					</el-form-item>
				  </el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="跳转类型" prop="swiper_type">
							<el-radio-group v-model="form.swiper_type">
								<el-radio :label="1">内部页面</el-radio>
								<el-radio :label="2">外部链接</el-radio>
								<el-radio :label="3">小程序</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>
				
				<el-row >
					<el-col :span="24">
						<el-form-item :label="form.swiper_type==2?'链接地址':'跳转页面'" prop="swiper_url">
							<el-input  v-model="form.swiper_url" autoComplete="off" clearable  :placeholder="form.swiper_type==2?'请输入链接地址':'请输入跳转页面'"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.swiper_type==3">
				  <el-col :span="24">
					<el-form-item label="">
					  <span class="tip-text">温馨提示：可填写跳转小程序时的指定页面</span>
					</el-form-item>
				  </el-col>
				</el-row>
				<el-row v-if="form.swiper_type == 3">
					<el-col :span="24">
						<el-form-item label="小程序appid" prop="swiper_appid">
							<el-input  v-model="form.swiper_appid" autoComplete="off" clearable  placeholder="请输入小程序appid"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="状态" prop="swiper_status">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.swiper_status"></el-switch>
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
				swiper_image:'',
				swiper_type:1,
				swiper_url:'',
				swiper_appid:'',
				swiper_status:1,
				createtime:'',
			},
			loading:false,
			rules: {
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
					axios.post(base_url + '/Swiper/update',this.form).then(res => {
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
