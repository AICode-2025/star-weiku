Vue.component('Update', {
	template: `
		<el-dialog title="修改" width="800px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-form-item label="标题" prop="sucai_topic_title">
							<el-input  v-model="form.sucai_topic_title" autoComplete="off" clearable  placeholder="请输入标题"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="封面" prop="sucai_topic_cover">
							<Upload v-if="show" size="small"  upload_type="2" file_ext="jpg,jpeg,png" file_type="image" :image.sync="form.sucai_topic_cover"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="描述" prop="sucai_topic_desc">
							<el-input  type="textarea" autoComplete="off" v-model="form.sucai_topic_desc"  :autosize="{ minRows: 2, maxRows: 4}" clearable placeholder="请输入描述"/>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="价格" prop="sucai_topic_price">
							<el-input  v-model="form.sucai_topic_price" autoComplete="off" clearable  placeholder="请输入价格"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="解锁积分" prop="sucai_topic_score">
							<el-input  v-model="form.sucai_topic_score" autoComplete="off" clearable  placeholder="请输入该专题解锁所需积分数量，填 0 则不支持积分解锁"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="状态" prop="sucai_topic_status">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.sucai_topic_status"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="推荐" prop="is_suggest">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_suggest"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="标签" prop="sucai_topic_tags">
							<Tag v-if="show" :tag_list.sync="form.sucai_topic_tags"></Tag>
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
				sucai_topic_title:'',
				sucai_topic_cover:'',
				sucai_topic_desc:'',
				sucai_topic_price:'',
				sucai_topic_score:'0',
				sucai_topic_status:1,
				is_suggest:0,
				sucai_topic_tags:[],
			},
			loading:false,
			rules: {
				sucai_topic_price:[
					{pattern:/(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '价格格式错误'}
				],
				sucai_topic_score:[
					{pattern:/^[0-9]*$/, message: '解锁积分格式错误'}
				],
			}
		}
	},
	methods: {
		open(){
			this.form = this.info
			this.setDefaultVal('sucai_topic_tags')
		},
		submit(){
			this.$refs['form'].validate(valid => {
				if(valid) {
					this.loading = true
					axios.post(base_url + '/SucaiTopic/update',this.form).then(res => {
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
