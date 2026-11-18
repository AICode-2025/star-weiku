Vue.component('Add', {
	template: `
		<el-dialog title="添加" width="1000px" :close-on-click-modal="false" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
			<el-tabs v-model="activeName">
				<el-tab-pane style="padding-top:10px"  label="基本信息" name="基本信息">
				<el-row v-if="!isMultipleDoc">
					<el-col :span="24">
						<el-form-item label="内容" prop="sucai_content">
							<el-input  type="textarea" autoComplete="off" v-model="form.sucai_content"  :autosize="{ minRows: 2, maxRows: 4}" clearable placeholder="请输入内容"/>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="!isMultipleDoc">
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：[文档]类型，上传文档后会自动同步文档名称到内容输入框。</span>
					  </el-form-item>
					</el-col>
				  </el-row>
				<el-row>
					<el-col :span="24">
						<el-form-item label="分类" prop="sucai_cat_id">
							<treeselect @deselect="deselectsucai_cat_id" v-if="show" :flat="true" :appendToBody="true" :default-expand-level="2" multiple v-model="form.sucai_cat_id" :options="sucai_cat_ids" :normalizer="normalizer" :show-count="true" zIndex="999999" placeholder="请选择所属分类" required/>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="素材图片" prop="sucai_images">
							<Upload v-if="show" size="small" :upload_config_id="upload_config_id"  file_ext="gif,png,jpeg,jpg" file_type="images" :images.sync="form.sucai_images"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row>
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：首图请勿选择素材默认图片，否则会导致前端显示异常。</span>
					  </el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 1 && form.sucai_images.length==1">
					<el-col :span="24">
						<el-form-item label="详情封面(单图)" prop="is_single_cover">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_single_cover"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row>
					<el-col :span="24" v-if="form.sucai_type_id == 1 && form.sucai_images.length==1">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：[图文、文档、网盘类型]只有1张图片时，关闭此开关，则封面图不在详情和列表页显示；开启后此图方可显示。</span>
					  </el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="是否置顶" prop="is_top">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_top"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>

				<el-row >
					<el-col :span="24">
						<el-form-item label="会员额度解锁" prop="is_vip_unlock_open">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_vip_unlock_open"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="创作者" prop="user_id">
							<select-page v-if="show" url="/Sucai/getVirtualAuthorId" :selectval.sync="form.user_id"></select-page>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="会员专属" prop="vip_id">
							<el-select  multiple style="width:100%" v-model="form.vip_id" filterable clearable placeholder="请选择会员专属" @change="vipChange">
								<el-option v-for="(item,i) in vip_ids" :key="i" :label="item.key" :value="item.val"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row>
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：选择会员专属后，非该类型会员的用户将无法解锁该素材，仅支持该会员类型的用户免费解锁。</span>
					  </el-form-item>
					</el-col>
				  </el-row>
				<el-row  v-if="form.vip_id==''||form.vip_id==null">
					<el-col :span="24">
						<el-form-item label="" prop="sucai_price">
							<div style="display: flex;align-items: center;justify-content: flex-start;">
								<div>
									<el-input  v-model="form.sucai_price" autoComplete="off" clearable  placeholder="请输入价格">
										<template slot="prepend">素材价格</template>
									</el-input>
								</div>
								<div>
									<el-input  v-model="form.sucai_virtual_price" autoComplete="off" clearable  placeholder="请输入划线价格">
										<template slot="prepend">划线价格</template>
									</el-input>
								</div>
								<div>
									<el-input  v-model="form.sucai_score" autoComplete="off" clearable  placeholder="请输入解锁该素材所需积分值">
										<template slot="prepend">解锁积分</template>
									</el-input>
								</div>
								<div>
									<el-input  v-model="form.bonus_score" autoComplete="off" clearable  placeholder="支付解锁素材的奖励积分，0则默认使用系统奖励设置。">
										<template slot="prepend">奖励积分</template>
									</el-input>
								</div>
							</div>
							
						</el-form-item>
					</el-col>
				</el-row>
				<el-row style="margin-top:1em">
					<el-col :span="24">
						<el-form-item label="关键词" prop="sucai_keyword">
							<Tag v-if="show" :tag_list.sync="form.sucai_keyword"></Tag>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row>
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：关键词用于web端SEO中的keyword，以及文章关联推荐。关键词建议不超过5个。</span>
					  </el-form-item>
					</el-col>
				  </el-row>
				</el-tab-pane>
				<el-tab-pane style="padding-top:10px"  label="素材附件" name="素材附件">
				<el-row >
					<el-col :span="24">
						<el-form-item label="类型" prop="sucai_type_id">
							<el-select style="width:100%" v-model="form.sucai_type_id" filterable clearable placeholder="请选择类型" :disabled="isMultipleDoc">
								<el-option v-for="(item,i) in sucai_type_ids" :key="i" :label="item.key" :value="item.val"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 2">
					<el-col :span="24">
						<el-form-item label="素材视频" prop="sucai_video">
							<Upload v-if="show" size="small" file_type="file"  file_ext="mp4,flv,wgt,m4a" :file.sync="form.sucai_video"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 2">
					<el-col :span="24">
						<el-form-item label="允许下载" prop="video_download">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.video_download"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 2">
					<el-col :span="24">
						<el-form-item label="试看时长(s)" prop="video_free_second">
							<el-input  v-model="form.video_free_second" autoComplete="off" clearable  placeholder="请输入视频试看时长，0为不允许试看。"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 3">
					<el-col :span="24">
						<el-form-item label="音频标题" prop="audio_title">
							<el-input  v-model="form.audio_title" autoComplete="off" clearable  placeholder="请输入音频标题"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 3">
					<el-col :span="24">
						<el-form-item label="素材音频" prop="sucai_audio">
							<Upload v-if="show" size="small" file_type="file" @getFilename="updateAudioTitle" file_ext="mp3,m4a,wma,aac,flac,wav,ogg,amr,3gpp" :file.sync="form.sucai_audio"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 3">
					<el-col :span="24">
						<el-form-item label="允许下载" prop="audio_download">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.audio_download"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 3">
					<el-col :span="24">
						<el-form-item label="试听时长(s)" prop="audio_free_second">
							<el-input  v-model="form.audio_free_second" autoComplete="off" clearable  placeholder="请输入音频试听时长，0为不允许试听。"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 4 && !isMultipleDoc">
					<el-col :span="24">
						<el-form-item label="文档标题" prop="sucai_doc_title">
							<el-input  v-model="form.sucai_doc_title" autoComplete="off" clearable  placeholder="请输入文档标题"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 4 && !isMultipleDoc">
					<el-col :span="24">
						<el-form-item label="素材文档" prop="sucai_doc">
							<Upload v-if="show" size="small" file_type="file" @getFilename="updateDocTitle" :file.sync="form.sucai_doc"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 4 && isMultipleDoc">
					<el-col :span="24">
						<el-form-item label="批量素材文档">
							<Upload size="small" file_type="files" :files.sync="form.sucai_docs"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 4 && !isMultipleDoc">
					<el-col :span="24">
						<el-form-item label="试看文档" prop="trial_doc">
							<Upload v-if="show" size="small" file_type="file" :file.sync="form.trial_doc"></Upload>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 4 && !isMultipleDoc">
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：此选项为前端供用户免费预览的文档上传选项，若开启腾讯COS和文档预览服务，则无需输入此选项。</span>
					  </el-form-item>
					</el-col>
				  </el-row>
				<el-row v-if="form.sucai_type_id == 4 && !isMultipleDoc">
					<el-col :span="24">
						<el-form-item label="文档预览页码" prop="trial_doc_page">
							<el-input  v-model="form.trial_doc_page" autoComplete="off" clearable  placeholder="请输入试看文档预览页码"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 4 && !isMultipleDoc">
					<el-col :span="24">
					  <el-form-item label="">
						<span class="tip-text">温馨提示：输入可试看的页码，例如输入2，则用户只可试看文档前2页。此配置需开启腾讯COS和文档预览服务，不输入则使用COS默认配置。</span>
					  </el-form-item>
					</el-col>
				  </el-row>
				<el-row v-if="form.sucai_type_id == 5">
					<el-col :span="24">
						<el-form-item label="网盘链接" prop="sucai_pan">
							<el-input  v-model="form.sucai_pan" autoComplete="off" clearable  placeholder="请输入网盘链接"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row v-if="form.sucai_type_id == 5">
					<el-col :span="24">
						<el-form-item label="网盘密码" prop="sucai_pan_code">
							<el-input  v-model="form.sucai_pan_code" autoComplete="off" clearable  placeholder="请输入网盘密码"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row>
					<el-col :span="24">
						<el-form-item label="社群" prop="social_group_id">
							<el-select   style="width:100%" v-model="form.social_group_id" filterable clearable placeholder="请选择社群">
								<el-option v-for="(item,i) in social_group_ids" :key="i" :label="item.key" :value="item.val"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				</el-tab-pane>
				<el-tab-pane style="padding-top:10px"  label="素材任务" name="素材任务" v-if="form.vip_id==''||form.vip_id==null">
				<el-row >
					<el-col :span="24">
						<el-form-item label="激励视频" prop="is_open_video">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_open_video"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="邀请助力" prop="is_open_invite">
							<el-switch :active-value="1" :inactive-value="0" v-model="form.is_open_invite"></el-switch>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="助力人数" prop="invite_num">
							<el-input  v-model="form.invite_num" autoComplete="off" clearable  placeholder="请输入助力人数"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				</el-tab-pane>
				<el-tab-pane style="padding-top:10px"  label="素材详情" name="素材详情">
				<el-row >
					<el-col :span="24">
						<el-form-item label="免费详情" prop="free_content" style="margin-top: 2em;">
							<wang-editor v-if="show"  :is_clear="is_clear" :wangcontent.sync="form.free_content"></wang-editor>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row >
					<el-col :span="24">
						<el-form-item label="付费详情" prop="pay_content">
							<wang-editor v-if="show"  :is_clear="is_clear" :wangcontent.sync="form.pay_content"></wang-editor>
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
		'treeselect':VueTreeselect.Treeselect,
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
		isMultipleDoc:{
			type:Boolean,
			default:false
		}
	},
	data(){
		return {
			upload_config_id:1,
			form: {
				sucai_content:'',
				sucai_type_id:1,
				sucai_cat_id:[],
				social_group_ids:[],
				sucai_status:1,
				sucai_images:[],
				sucai_video:'',
				sucai_audio:'',
				sucai_doc:'',
				sucai_docs:[],
				sucai_doc_title:'',
				sucai_pan:'',
				sucai_pan_code:'',
				is_top:0,
				view_count:'0',
				download_count:'0',
				share_count:'0',
				user_id:null,
				createtime:'',
				sucai_price:'0',
				sucai_virtual_price:'0',
				is_open_video:0,
				is_open_invite:0,
				invite_num:0,
				sucai_score:0,
				audio_download:1,
				video_download:1,
				audio_free_second:'0',
				video_free_second:'0',
				trial_doc:'',
				free_content:'',
				pay_content:'',
				is_single_cover:0,
				audio_title:'',
				sucai_keyword:[],
				social_group_id:'',
				trial_doc_page:'',
				bonus_score:0,
				vip_id:'',
				is_vip_unlock_open:1,
			},
			sucai_type_ids:[{
				key:'加载中...',
				val:'0'
			}],
			sucai_cat_ids:[{
				key:'加载中...',
				val:'0'
			}],
			social_group_ids:[],
			vip_ids:[],
			is_clear:false,
			loading:false,
			activeName:'基本信息',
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
				sucai_price:[
					{pattern:/(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '价格格式错误'}
				],
				sucai_virtual_price:[
					{pattern:/(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/, message: '划线价格格式错误'}
				],
				invite_num:[
					{pattern:/^[0-9]*$/, message: '助力人数格式错误'}
				],
				sucai_score:[
					{pattern:/^[0-9]*$/, message: '兑换积分格式错误'}
				],
				audio_free_second:[
					{pattern:/^[0-9]*$/, message: '音频试听时长格式错误'}
				],
				video_free_second:[
					{pattern:/^[0-9]*$/, message: '视频试看时长格式错误'}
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
						this.form.sucai_score = res.data.data.sucai_score;
					}
				})
			}
		}
	},
	methods: {
		vipChange(e){
			if(e){
				this.form.sucai_score = 0;
				this.form.sucai_price = 0;
				this.form.is_open_invite = 0;
				this.form.is_open_video = 0;
				this.form.bonus_score = 0
			}
		},
		updateDocTitle(data){
			this.form.sucai_doc_title = data;
			if(this.form.sucai_content==''){
				this.form.sucai_content = data;
			}
		},
		updateAudioTitle(data){
			this.form.audio_title = data;
		},
		open(){
			this.activeName = '基本信息';
			if(this.isMultipleDoc){
				this.form.sucai_type_id = 4;
			}
		},
		submit(){
			if(this.isMultipleDoc){
				this.form.sucai_type_id = 4;
			}
			this.$refs['form'].validate(valid => {
				if(valid) {
					console.log(this.form.sucai_cat_id);
					if(this.form.sucai_cat_id.length==0){
						this.$message.error("请选择素材分类");
						return;
					}else{
						this.loading = true
						if(this.isMultipleDoc){
							axios.post(base_url + '/Sucai/batchAddDoc',this.form).then(res => {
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
						}else{
							axios.post(base_url + '/Sucai/add',this.form).then(res => {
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

					}

				}
			})
		},
		normalizer(node) {
			if (node.children && !node.children.length) {
				delete node.children
			}
			return {
				id: node.val,
				label: node.key,
				children: node.children
			}
		},
		deselectsucai_cat_id(node){
			const arr = this.form.sucai_cat_id
			arr.splice(arr.findIndex(item => item == node.val),1)
		},
		closeForm(){
			this.$emit('update:show', false)
			this.loading = false
			this.form.sucai_docs = [];
			if (this.$refs['form']!==undefined) {
				this.$refs['form'].resetFields()
			}
			this.is_clear = true
		},
	}
})
