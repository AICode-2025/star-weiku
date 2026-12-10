Vue.component('Detail', {
	template: `
		<el-dialog title="查看详情" width="600px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<table cellpadding="0" cellspacing="0" class="table table-bordered" align="center" width="100%" style="word-break:break-all; margin-bottom:50px;  font-size:13px;">
				<tbody>
					<tr>
						<td class="title" width="100">登录名：</td>
						<td>
							{{form.username}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">昵称：</td>
						<td>
							{{form.nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">头像：</td>
						<td>
							<el-image v-if="form.headimg" class="table_list_pic" :src="form.headimg"  :preview-src-list="[form.headimg]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">微信号：</td>
						<td>
							{{form.wechat}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">openid：</td>
						<td>
							{{form.openid}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">实名：</td>
						<td>
							{{form.realname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付宝账号：</td>
						<td>
							{{form.alipay_account}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">支付宝收款码：</td>
						<td>
							<el-image v-if="form.alipay_qrcode" class="table_list_pic" :src="form.alipay_qrcode"  :preview-src-list="[form.alipay_qrcode]"></el-image>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">推广员：</td>
						<td>
							<span v-if="form.is_spread == '1'">开启</span>
							<span v-if="form.is_spread == '0'">关闭</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">手机号：</td>
						<td>
							{{form.mobilephone}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">创作者：</td>
						<td>
							<span v-if="form.is_author == '1'">开启</span>
							<span v-if="form.is_author == '0'">关闭</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">免审：</td>
						<td>
							<span v-if="form.is_author_verify == '1'">开启</span>
							<span v-if="form.is_author_verify == '0'">关闭</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">虚拟创作者：</td>
						<td>
							<span v-if="form.is_virtual_author == '1'">开启</span>
							<span v-if="form.is_virtual_author == '0'">关闭</span>
						</td>
					</tr>
					<tr>
						<td class="title" width="100">创建时间：</td>
						<td>
							{{parseTime(form.createtime)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">会员等级：</td>
						<td>
							{{form.vip_name}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">到期时间：</td>
						<td>
							{{parseTime(form.expiretime)}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">成长值：</td>
						<td>
							{{form.user_score}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">上级用户：</td>
						<td>
							{{form.p_nickname}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">余额：</td>
						<td>
							{{form.money}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">个性签名：</td>
						<td>
							{{form.user_sign}}
						</td>
					</tr>
					<tr>
						<td class="title" width="100">主页顶图：</td>
						<td>
							<el-image v-if="form.user_background" class="table_list_pic" :src="form.user_background"  :preview-src-list="[form.user_background]"></el-image>
						</td>
					</tr>
				</tbody>
			</table>
		</el-dialog>
	`
	,
	props: {
		show: {
			type: Boolean,
			default: true
		},
		size: {
			type: String,
			default: 'mini'
		},
		info: {
			type: Object,
		},
	},
	data() {
		return {
			form:{
			},
		}
	},
	methods: {
		open(){
			axios.post(base_url+'/User/detail',this.info).then(res => {
				this.form = res.data.data
			})
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
