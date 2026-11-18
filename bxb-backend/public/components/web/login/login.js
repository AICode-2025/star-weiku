Vue.component('Login', {
    template: `
		<el-dialog
                width="800px"
                append-to-body
                style="margin-top:20vh;"
                :before-close="closeForm"
                :show-close="false"
                custom-class="loginDialog"
                :visible="show">
                <div style="position: absolute;top: 10px;right: 10px;display: flex;align-items: center;justify-content: flex-end;">
                    <img :src="loginMode=='account'?wechatImg:accountImg" /><img :src="loginMode=='account'?wechatIcon:accountIcon" style="width: 50px;cursor: pointer;" @click="changeMode"/>
                </div>
                <div style="width: 100%;min-height: 500px;display: flex;align-items: center;justify-content: space-between;" v-if="loginMode=='account'">
                    <div style="display: flex;justify-content: center;align-items: center;width: 50%;background-image: url('/static/pc/images/bg.jpg');background-position:center center;background-size: cover;background-repeat: no-repeat;min-height: 500px;"></div>
                    <div style="display: flex;justify-content: center;align-items: center;width: 50%;flex-direction: column;">
                        <el-form :model="form" ref="loginForm" :rules="loginRules" v-show="!showRegisterForm&&!showBindQrcode" style="width: 90%;">
                            <el-form-item label="登录名" :label-width="formLabelWidth" prop="username">
                                <el-input suffix-icon="el-icon-user" v-model="form.username" autocomplete="off"></el-input>
                            </el-form-item>
                            <el-form-item label="密码" :label-width="formLabelWidth" prop="password">
                                <el-input suffix-icon="el-icon-lock" v-model="form.password" type="password" autocomplete="off"></el-input>
                            </el-form-item>
                        </el-form>
                        <el-form ref="registerForm" :model="form" v-show="showRegisterForm" :rules="rules" style="width: 90%;">
                            <el-form-item label="登录名" :label-width="formLabelWidth" prop="username">
                                <el-input suffix-icon="el-icon-user" v-model="form.username" autocomplete="off"></el-input>
                            </el-form-item>
                            <el-form-item label="密码" :label-width="formLabelWidth" prop="password">
                                <el-input suffix-icon="el-icon-lock" v-model="form.password" type="password" autocomplete="off"></el-input>
                            </el-form-item>
                            <el-form-item label="重复密码" :label-width="formLabelWidth" prop="repassword">
                                <el-input suffix-icon="el-icon-lock" v-model="form.repassword" type="password" autocomplete="off"></el-input>
                            </el-form-item>
                        </el-form>
                        <div style="width: 100%;display: flex;align-items: center;justify-content: flex-end;width: 90%;position: relative;" v-if="!showBindQrcode">
                            <div class="register-text" @click="loginFormToggle" style="margin-right: 2em;">{{registerText}}</div>
                            <div>
                                <el-button @click="closeForm">取 消</el-button>
                                <el-button type="primary" @click="handleSubmit">{{loginText}}</el-button>
                            </div>
                        </div>  
                        <div class="main" v-if="showBindQrcode"> 
                          <div id="login_container_wechat">
                            <!-- 二维码 -->
                            <img :src="qrcodeBindBase64" alt="" v-show="qrcodeBindBase64!=''&&!timeOutBind">
                            <div class="timeout-cover" v-show="timeOutBind">
                              <div>您的二维码已失效</div>
                              <div>请点击下方刷新按钮</div>
                            </div>
                          </div>
                          <div style="text-align: center; margin: 30px auto">
                            {{bindQrcodeTips}}
                            <a href="javascript:;" @click="refreshBindCode"><i class="el-icon-refresh" />刷新 </a>
                          </div>
                        </div>
                    </div>
                </div>
                <div style="width: 100%;min-height: 500px;display: flex;align-items: center;justify-content: space-between;" v-else>
                    <div style="display: flex;justify-content: center;align-items: center;width: 50%;background-image: url('/static/pc/images/bg.jpg');background-position:center center;background-size: cover;background-repeat: no-repeat;min-height: 500px;"></div>
                    <div style="display: flex;justify-content: center;align-items: center;width: 50%;flex-direction: column;">
                        <div class="main"> 
                          <div id="login_container_wechat" ref="qrCodeUrl">
                            <!-- 二维码 -->
                            <img :src="qrcodeBase64" alt="" v-show="qrcodeBase64!=''&&!timeOut">
                            <div class="timeout-cover" v-show="timeOut">
                              <div>您的二维码已失效</div>
                              <div>请点击下方刷新按钮</div>
                            </div>
                          </div>
                          <div style="text-align: center; margin: 30px auto">
                            {{qrcodeTips}}
                            <a href="javascript:;" @click="refreshCode"><i class="el-icon-refresh" />刷新 </a>
                          </div>
                        </div>
                    </div>
                </div>
        </el-dialog>
	`
    ,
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
        var validatePass2 = (rule, value, callback) => {
            if (value === '') {
                callback(new Error('请再次输入密码'))
            } else if (value !== this.form.password) {
                callback(new Error('两次输入密码不一致'))
            } else {
                callback()
            }
        };
        var validateUsername = (rule, value, callback) => {
            if (value === '') {
                callback(new Error('请输入登录名'))
            } else {
                axios.post(base_url + '/User/isUsernameExist', {username:value,tenant_id:tenant_id}).then(res => {
                    if (res.data.status == 200) {
                        callback()
                    } else {
                        callback(new Error(res.data.msg))
                    }
                })

            }
        };
        return {
            showBindQrcode:false,
            bindQrcodeTips:"请使用微信扫一扫绑定账号",
            bindStatus:0,
            timeOutBind:false,
            bindTimer:null,
            bindTimerCount:0,
            qrcodeBindBase64:null,
            qrcodeTips:"请使用微信扫一扫登录",
            qrcodeStatus:0,
            loginMode:"account",
            wechatImg:"/static/pc/images/mp-login-tips.png",
            wechatIcon:"/static/pc/images/mp-login-qrcode.png",
            accountImg:"/static/pc/images/pc-login-tips.png",
            accountIcon:"/static/pc/images/pc-login.png",
            registerText:"没有账号？立即注册",
            loginText:"登 录",
            formLabelWidth:"80px",
            form:{
                username:null,
                password:null,
                repassword:null
            },
            formTitle:"登录",
            showRegisterForm:false,
            userinfo:null,
            loginRules:{
                username:[
                    { required: true,message: '请输入登录名',trigger: 'blur' }
                ],
                password:[
                    { required: true,message: '请输入密码',trigger: 'blur' }
                ],
            },
            rules: {
                username:[
                    { required: true,validator: validateUsername, trigger: 'blur' }
                ],
                password: [
                    { required: true, message: '请输入密码', trigger: 'blur' },
                    { pattern: /^(?![a-zA-Z]+$)(?![A-Z0-9]+$)(?![A-Z\W_]+$)(?![a-z0-9]+$)(?![a-z\W_]+$)(?![0-9\W_]+$)[a-zA-Z0-9\W_]{8,30}$/, message: '请包含数字、大、小写字母,长度8-30位' }
                ],
                repassword: [
                    { required: true, validator: validatePass2, trigger: 'blur' }
                ]
            },
            // 微信登录定时器
            wechatTimer: null,
            // 微信登录定时器倒计时
            wechatTimerCount: 0,
            // 微信登录二维码
            qrcodeBase64:"",
            // 微信登录唯一标志
            qToken: undefined,
            // 微信登录二维码是否超时
            timeOut: false
        }
    },
    methods: {
        changeMode(){
          if(this.loginMode=="account"){
              this.loginMode = 'wechat';
              if(this.qrcodeBase64==''){
                  this.getQrcode();
              }
              if (this.bindTimerCount > 180) {
                  this.clearBindTimer()
              }
          }else{
              if (this.wechatTimerCount > 180) {
                  this.clearWechatTimer()
              }
              this.loginMode = 'account';
          }
        },
        getQrcode(){
            axios.post(base_url + '/User/getLoginQrcode', {tenant_id:tenant_id},{withCredentials:true}).then(res => {
                if(res.status==200){
                    this.timeOut = false;
                    this.qrcodeBase64 = res.data.data;
                    this.qToken = res.data.token;
                    this.wechatTimer = setInterval(() => {
                        this.getScanResult()
                        // 定时器累加
                        this.wechatTimerCount = this.wechatTimerCount + 1
                        // 超过一分钟，清除定时器
                        if (this.wechatTimerCount > 180) {
                            this.clearWechatTimer()
                        }
                    }, 1000);
                }else{
                    this.$message.error("获取二维码失败，请刷新页面重试")
                }

            });
        },
        getScanResult(){
            let that = this;
            axios.post(base_url + '/User/getScanStatus',{
                token: this.qToken,
                tenant_id:tenant_id
            },{withCredentials:true}).then(res => {
                const { status, data } = res
                let code = data.code;
                if (status == 200) {
                    // [status]: -1过期   0二维码正常  1已被扫描   2已被操作（成功或失败）
                    this.qrcodeStatus = code;
                    if (code == 0) {
                        this.qrcodeTips = "请使用微信扫一扫登录";
                        console.log('二维码状态正常')
                    } else if (code == 1) {
                        this.qrcodeTips = "二维码已扫描...";
                        console.log('二维码已被扫描')
                    } else if (code == 2) {
                        this.qrcodeTips = "扫码登录已确认，正在登录中...";
                        console.log('登录成功')
                        // 关闭定时器
                        this.clearWechatTimer()
                        // 拿到token
                        if (data) {
                            // 在这里实现web登录
                            that.closeForm();
                            that.$message({
                                type: 'success',
                                message: "登录成功"
                            });
                            window.location.reload();
                        }
                    } else if (code == 3) {
                        this.qrcodeTips = "登录失败，请刷新重试";
                        console.log('登录失败')
                        this.timeOut = true
                        this.clearWechatTimer()
                    }else if (code == -1) {
                        this.qrcodeTips = "二维码已过期...";
                        console.log('二维码过期了')
                        this.timeOut = true
                        this.clearWechatTimer()
                    }else if (code == -2) {
                        this.qrcodeTips = "您取消了扫码登陆确认...";
                        console.log('取消确认')
                        this.timeOut = true
                        this.clearWechatTimer()
                    }
                }
            });
        },
        // 刷新二维码
        refreshCode () {
            // 清除微信定时器
            this.clearWechatTimer()
            this.getQrcode()
        },
        // 清除微信定时器
        clearWechatTimer () {
            clearInterval(this.wechatTimer)
            this.wechatTimerCount = 0
        },
        getBindQrcode(){
            axios.post(base_url + '/User/getBindQrcode', {username:this.form.username,password:this.form.password,tenant_id:tenant_id},{withCredentials:true}).then(res => {
                if(res.status==200){
                    this.timeOutBind = false;
                    this.qrcodeBindBase64 = res.data.data;
                    this.bindTimer = setInterval(() => {
                        this.getBindResult()
                        // 定时器累加
                        this.bindTimerCount = this.bindTimerCount + 1
                        // 超过一分钟，清除定时器
                        if (this.bindTimerCount > 180) {
                            this.clearWechatTimer()
                        }
                    }, 1000);
                }else{
                    this.$message.error("获取二维码失败，请刷新页面重试")
                }

            });
        },
        getBindResult(){
            let that = this;
            axios.post(base_url + '/User/getBindStatus',{
                username: this.form.username,
                tenant_id:tenant_id
            },{withCredentials:true}).then(res => {
                const { status, data } = res
                let code = data.code;
                if (status == 200) {
                    // [status]: -1过期   0二维码正常  1已被扫描   2已被操作（成功或失败）
                    this.qrcodeStatus = code;
                    if (code == 0) {
                        this.bindQrcodeTips = "请使用微信扫一扫绑定账号";
                        console.log('二维码状态正常')
                    } else if (code == 1) {
                        this.bindQrcodeTips = "二维码已扫描...";
                        console.log('二维码已被扫描')
                    } else if (code == 2) {
                        this.bindQrcodeTips = "扫码绑定已确认，正在绑定中...";
                        console.log('绑定成功')
                        // 关闭定时器
                        this.clearBindTimer()
                        // 拿到token
                        if (data) {
                            // 在这里实现web登录
                            that.closeForm();
                            that.$message({
                                type: 'success',
                                message: "绑定成功"
                            });
                            window.location.reload();
                        }
                    } else if (code == 3) {
                        this.bindQrcodeTips = "绑定失败，请刷新重试";
                        console.log('登录失败')
                        this.timeOutBind = true
                        this.clearBindTimer()
                    }else if (code == -1) {
                        this.bindQrcodeTips = "二维码已过期...";
                        console.log('二维码过期了')
                        this.timeOutBind = true
                        this.clearBindTimer()
                    }else if (code == -2) {
                        this.bindQrcodeTips = "您取消了扫码绑定确认...";
                        console.log('取消确认')
                        this.timeOutBind = true
                        this.clearBindTimer()
                    }
                }
            });
        },
        // 刷新二维码
        refreshBindCode () {
            // 清除微信定时器
            this.clearBindTimer()
            this.getBindQrcode()
        },
        // 清除微信定时器
        clearBindTimer () {
            clearInterval(this.bindTimer)
            this.bindTimerCount = 0
        },
        login(){
            let that = this;
            this.$refs.loginForm.validate((valid) => {
                if (valid) {
                    axios.post(base_url + '/User/login', {username:this.form.username,password:this.form.password,tenant_id:tenant_id}).then(res => {
                        if (res.data.status == 200) {
                            that.userinfo = res.data.data;
                            //账号密码登录后，判断该账号密码是否已绑定微信小程序用户，如果未绑定则进行扫码绑定
                            if(that.userinfo.openid==null){
                                this.getBindQrcode();
                                this.showBindQrcode = true;
                            }else{
                                that.closeForm();
                                that.$message({
                                    type: 'success',
                                    message: "登录成功"
                                });
                                window.location.reload();
                            }
                        } else {
                            that.$message({
                                type: 'info',
                                message: res.data.msg
                            });
                        }
                    })
                }
            });

        },
        loginFormToggle(){
            this.showRegisterForm = !this.showRegisterForm;
            if(this.showRegisterForm){
                this.registerText = "已有账号？去登录";
                this.formTitle = "注册";
                this.loginText = "注 册";
            }else{
                this.registerText = "没有账号？立即注册";
                this.formTitle = "登录";
                this.loginText = "登 录";
            }
        },
        handleSubmit(){
            if(this.showRegisterForm){
                this.register();
            }else{
                this.login();
            }
        },
        register(){
            let that = this;
            this.$refs.registerForm.validate((valid) => {
                if (valid) {
                    axios.post(base_url + '/User/register', {username:this.form.username,password:this.form.password,tenant_id:tenant_id}).then(res => {
                        if (res.data.status == 200) {
                            this.$alert('恭喜您，注册成功', '提示', {
                                confirmButtonText: '确定',
                                callback: action => {
                                    that.loginFormToggle();
                                }
                            });
                        } else {
                            that.$message({
                                type: 'info',
                                message: res.data.msg
                            });
                        }
                    })
                } else {
                    console.log('error submit!!');
                    return false;
                }
            });
        },
        closeForm(){
            this.$emit('update:show', false)
            this.clearWechatTimer()
            this.clearBindTimer()
            this.loading = false
            if (this.$refs['loginForm']!==undefined) {
                this.$refs['loginForm'].resetFields()
            }
            this.is_clear = true
        },
    }
})
