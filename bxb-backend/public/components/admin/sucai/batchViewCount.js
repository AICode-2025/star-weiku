Vue.component('Batchviewcount', {
	template: `
		<el-dialog title="一键设置虚拟浏览量" width="" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'90px'">
				<el-row >
					<el-col :span="5" style="display: flex;">
						<el-form-item label="浏览量" prop="view_count">
							<el-input style="width: 150px;" v-model="form.view_count_min" autoComplete="off" clearable  placeholder="浏览量最小值"></el-input>
						</el-form-item>
					</el-col>
					<el-col :span="4">
						<el-form-item label="" prop="view_count">
							<el-input style="width: 150px;" v-model="form.view_count_max" autoComplete="off" clearable  placeholder="浏览量最大值"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="5" style="display: flex;">
						<el-form-item label="下载量" prop="download_count">
							<el-input style="width: 150px;" v-model="form.download_count_min" autoComplete="off" clearable  placeholder="下载量最小值"></el-input>
						</el-form-item>
					</el-col>
					<el-col :span="4">
						<el-form-item label="" prop="download_count">
							<el-input style="width: 150px;" v-model="form.download_count_max" autoComplete="off" clearable  placeholder="下载量最大值"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="5" style="display: flex;">
						<el-form-item label="分享次数" prop="share_count">
							<el-input style="width: 150px;" v-model="form.share_count_min" autoComplete="off" clearable  placeholder="分享次数最小值"></el-input>
						</el-form-item>
					</el-col>
					<el-col :span="4">
						<el-form-item label="" prop="share_count">
							<el-input style="width: 150px;" v-model="form.share_count_max" autoComplete="off" clearable  placeholder="分享次数最大值"></el-input>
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
			},
			sucai_type_ids:[],
			sucai_cat_ids:[],
			social_group_ids:[],
			vip_ids:[],
			loading:false,
			rules: {
				view_count:[
					{pattern:/^[0-9]*$/, message: '浏览量格式错误'}
				],
				download_count:[
					{pattern:/^[0-9]*$/, message: '下载量格式错误'}
				],
				share_count:[
					{pattern:/^[0-9]*$/, message: '分享次数格式错误'}
				],
			}
		}
	},
	watch:{
		show(val){
			if(val){
				axios.post(base_url + '/Sucai/getFieldList').then(res => {
					if(res.data.status == 200){
						this.sucai_type_ids = res.data.data.sucai_type_ids
						this.sucai_cat_ids = res.data.data.sucai_cat_ids
						this.social_group_ids = res.data.data.social_group_ids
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
					axios.post(base_url + '/Sucai/batchViewCount',this.form).then(res => {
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
