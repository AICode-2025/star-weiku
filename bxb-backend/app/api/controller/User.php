<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use app\api\service\AppWechatConfig;
use app\api\service\MiniConfig;
use think\facade\Cache;
use think\facade\Db;
use think\facade\Log;
use think\exception\ValidateException;
use utils\sms\AliSmsService;
use utils\sms\JisuSmsService;
use utils\sms\JuheSmsService;

/**
 * 用户接口
 * 契约：/User/qrcodeLogin  /User/qrcodeBind  /User/updateQrcodeLoginStatus
 *       /User/updateQrcodeBindStatus  /User/getUserInfo  /User/refreshUserInfo
 *       /User/saveProfile  /User/find  /User/getUserMobile  /User/isUsernameExist
 *       /User/upgradeUser  /User/findSpreadUserList
 *
 * 返回结构按原版小程序消费习惯：
 * - 登录类：{code:200, data:用户对象, token}（原版 200 == res.code / res.status）
 * - refreshUserInfo / getUserInfo：{data:用户对象, token}
 * - 查询类：data 直接是对象/数字
 */
class User extends Common
{
    /** 扫码登录 token 缓存前缀（web 端轮询用） */
    private const QR_LOGIN = 'qr_login_';
    /** 扫码绑定缓存前缀 */
    private const QR_BIND = 'qr_bind_';

    /**
     * 小程序扫码登录（原版：200 == res.status，随后取 res.userinfo / res.token）
     */
    public function qrcodeLogin()
    {
        $user = $this->loginByCode();

        $token = $this->setToken($user['user_id']);

        // 记录扫码状态，供 web 端轮询取 token
        $qrToken = trim((string) $this->request->param('token', ''));
        if ($qrToken !== '') {
            Cache::set(self::QR_LOGIN . $qrToken, [
                'status'   => 1,
                'uid'      => $user['user_id'],
                'token'    => $token,
                'userinfo' => $user,
            ], 600);
        }

        return $this->ok([
            'status'   => 200,
            'code'     => 200,
            'token'    => $token,
            'userinfo' => $user,
            'data'     => $user,
        ], '登录成功');
    }

    /**
     * 扫码绑定（微信账号绑定到已有账号，原版：200 == res.status）
     */
    public function qrcodeBind()
    {
        $username = trim((string) $this->request->param('username', ''));
        $password = (string) $this->request->param('password', '');
        if ($username === '' || $password === '') {
            throw new ValidateException('账号或密码不能为空');
        }

        $target = Db::name('user')->where('username', $username)->find();
        if (!$target) {
            throw new ValidateException('账号不存在');
        }
        $stored = (string) $target['password'];
        $ok     = $stored !== '' && (
            $stored === md5($password . config('my.password_secrect'))
            || $stored === md5($password)
            || $stored === $password
        );
        if (!$ok) {
            throw new ValidateException('密码错误');
        }

        // 把当前微信 openid 绑到该账号上
        $openid = $this->codeToOpenid($this->request->param('code', ''));
        if ($openid !== '') {
            $occupied = Db::name('user')->where('openid', $openid)->where('user_id', '<>', $target['user_id'])->find();
            if ($occupied) {
                // 解绑旧的微信用户，避免 openid 唯一冲突
                Db::name('user')->where('user_id', $occupied['user_id'])->update(['openid' => '']);
            }
            Db::name('user')->where('user_id', $target['user_id'])->update(['openid' => $openid]);
        }

        $fields = ['nickname', 'headimg'];
        $save   = [];
        foreach ($fields as $f) {
            $v = $this->request->param($f, '');
            if ($v !== '' && $v !== null) {
                $save[$f] = $v;
            }
        }
        if ($save) {
            $save['update_time'] = time();
            Db::name('user')->where('user_id', $target['user_id'])->update($save);
        }

        $user  = $this->cleanUser(Db::name('user')->where('user_id', $target['user_id'])->find());
        $token = $this->setToken($user['user_id']);

        Cache::set(self::QR_BIND . $username, ['status' => 1, 'uid' => $user['user_id']], 600);

        return $this->ok([
            'status'   => 200,
            'code'     => 200,
            'token'    => $token,
            'userinfo' => $user,
            'data'     => $user,
        ], '绑定成功');
    }

    /** 扫码登录状态上报（-2 取消 / 1 已扫码） */
    public function updateQrcodeLoginStatus()
    {
        $qrToken = trim((string) $this->request->param('token', ''));
        $status  = (int) $this->request->param('status', 0);

        if ($qrToken !== '') {
            $old = Cache::get(self::QR_LOGIN . $qrToken) ?: [];
            $old['status'] = $status;
            Cache::set(self::QR_LOGIN . $qrToken, $old, 600);
        }

        return $this->ok(1);
    }

    /** 扫码绑定状态上报 */
    public function updateQrcodeBindStatus()
    {
        $username = trim((string) $this->request->param('username', ''));
        $status   = (int) $this->request->param('status', 0);

        if ($username !== '') {
            $old = Cache::get(self::QR_BIND . $username) ?: [];
            $old['status'] = $status;
            Cache::set(self::QR_BIND . $username, $old, 600);
        }

        return $this->ok(1);
    }

    /**
     * 获取用户信息
     * 原版两处用法：
     * 1) 静默登录：getUserInfo({code, nickname, headimg, sex, district, pid})
     *    → 200 == res.code 时取 res.data / res.token
     * 2) 已登录刷新：带 Authorization 头 → 取 res.data / res.token
     */
    public function getUserInfo()
    {
        $code = trim((string) $this->request->param('code', ''));

        if ($code !== '') {
            $user  = $this->loginByCode();
            $token = $this->setToken($user['user_id']);

            return $this->ok([
                'code'     => 200,
                'status'   => 200,
                'token'    => $token,
                'data'     => $user,
                'userinfo' => $user,
            ], '登录成功');
        }

        // 本接口在路由上是公开的（要支持静默登录），token 用可选解析
        $uid  = $this->optionalUid();
        $user = $uid > 0 ? $this->cleanUser(Db::name('user')->where('user_id', $uid)->find()) : null;
        if (!$user) {
            throw new ValidateException('登录已过期，请重新登录');
        }

        return $this->ok([
            'code'     => 200,
            'status'   => 200,
            'token'    => $this->setToken($uid),
            'data'     => $user,
            'userinfo' => $user,
        ]);
    }

    /**
     * 发送短信验证码
     * 服务商由后台配置决定（聚合 / 极速 / 阿里，任一齐全即可）；
     * 未配置时明确报错，不伪造发送成功，也不占用频控与验证码缓存。
     */
    public function sendSmsCode()
    {
        $mobile = trim((string) $this->request->param('mobile', $this->request->param('mobilephone', '')));
        if (!preg_match('/^1\d{10}$/', $mobile)) {
            throw new ValidateException('请输入正确的手机号');
        }

        if (!$this->smsServiceConfigured()) {
            throw new ValidateException('短信服务未配置');
        }

        // 同一手机号 60 秒一次
        $freqKey = 'sms_send_lock_' . $mobile;
        if (cache($freqKey)) {
            throw new ValidateException('验证码发送过于频繁，请60秒后重试');
        }

        // 每日上限（同一手机号 10 条）
        $dayKey   = 'sms_send_day_' . $mobile . '_' . date('Ymd');
        $sentToday = (int) (cache($dayKey) ?: 0);
        if ($sentToday >= 10) {
            throw new ValidateException('该手机号今日发送次数已达上限');
        }

        // 生成验证码（smsLogin 读取 sms_code_{mobile}），先发送成功再落缓存与频控
        $code     = (string) random_int(100000, 999999);
        $expireIn = 300;
        $this->sendSmsByService($mobile, $code);

        cache('sms_code_' . $mobile, [
            'code'        => $code,
            'mobile'      => $mobile,
            'create_time' => time(),
        ], $expireIn);
        cache($freqKey, 1, 60);
        cache($dayKey, $sentToday + 1, max(1, strtotime('tomorrow') - time()));

        return $this->ok(['expire_in' => $expireIn], '验证码已发送');
    }

    /**
     * 短信发送通道：按后台已配置的服务商依次尝试。
     * 三家配置项见 config/my.php（juhe_* / jisu_* / ali_*），配了哪家就走哪家。
     * 阿里通道依赖 vendor/aliyunsms（当前仓库未内置），缺依赖时跳过并记日志，不阻断其它通道。
     */
    private function sendSmsByService(string $mobile, string $code): void
    {
        if (!$this->smsServiceConfigured()) {
            throw new ValidateException('短信服务未配置');
        }

        $payload = ['mobile' => $mobile, 'code' => $code];
        $errors  = [];

        if (config('my.jisu_sms_key') && config('my.jisu_sms_tempCode')) {
            try {
                JisuSmsService::sendSms($payload);
                return;
            } catch (\Throwable $e) {
                $errors[] = '极速:' . $e->getMessage();
            }
        }

        if (config('my.juhe_sms_key') && config('my.juhe_sms_tempCode')) {
            try {
                JuheSmsService::sendSms($payload);
                return;
            } catch (\Throwable $e) {
                $errors[] = '聚合:' . $e->getMessage();
            }
        }

        if (config('my.ali_sms_accessKeyId') && config('my.ali_sms_accessKeySecret')
            && config('my.ali_sms_signname') && config('my.ali_sms_tempCode')) {
            if (!is_dir(app()->getRootPath() . 'vendor/aliyunsms')) {
                Log::warning('阿里短信通道已配置但缺少 vendor/aliyunsms 依赖，已跳过');
                $errors[] = '阿里:缺少依赖';
            } else {
                try {
                    (new AliSmsService())->sendSms($payload);
                    return;
                } catch (\Throwable $e) {
                    $errors[] = '阿里:' . $e->getMessage();
                }
            }
        }

        Log::error('短信发送失败 mobile=' . $mobile . ' ' . implode(' | ', $errors));
        throw new ValidateException('短信发送失败，请稍后重试');
    }

    /**
     * 短信验证码登录（手机号未注册则自动注册）
     * 参数：mobile（兼容 mobilephone）、code（兼容 verify）；
     *      也支持 SmsAuth 的 verify_id + verify + mobile 组合。
     * 返回与小程序登录一致：{code:200, status:200, token, data, userinfo}
     */
    public function smsLogin()
    {
        $mobile = trim((string) $this->request->param('mobile', $this->request->param('mobilephone', '')));
        $code   = trim((string) $this->request->param('code', $this->request->param('verify', '')));

        if (!preg_match('/^1\d{10}$/', $mobile)) {
            throw new ValidateException('请输入正确的手机号');
        }
        if ($code === '') {
            throw new ValidateException('请输入短信验证码');
        }

        // 短信服务未配置时明确报错，不做静默放行
        if (!$this->smsServiceConfigured()) {
            throw new ValidateException('短信服务未配置，暂无法使用短信登录');
        }

        $verifyId = trim((string) $this->request->param('verify_id', ''));
        $cacheKey = $verifyId !== '' ? $verifyId : ('sms_code_' . $mobile);
        $cacheData = cache($cacheKey);

        if (!$cacheData || (string) ($cacheData['code'] ?? '') !== $code) {
            throw new ValidateException('验证码错误或者已过期');
        }
        if ($verifyId !== '' && (string) ($cacheData['mobile'] ?? '') !== $mobile) {
            throw new ValidateException('手机号与验证不一致');
        }

        // 验证码一次性使用
        cache($cacheKey, null);

        $user = UserModel::where('mobilephone', $mobile)->find();

        if (!$user) {
            $user = new UserModel();
            // openid 唯一索引不允许重复空串，手机号注册用户用固定前缀占位
            $user->openid      = 'sms_' . md5($mobile);
            $user->unionid     = '';
            $user->nickname    = '用户' . substr($mobile, -4);
            $user->headimg     = '';
            $user->mobilephone = $mobile;
            $user->pid         = (int) $this->request->param('pid', 0);
            $user->app_id      = $this->appId;
            $user->tenant_id   = $this->tenantId;
            $user->create_time = time();
            $user->save();

            $this->awardInviteScore((int) $user->pid, (int) $user->user_id);
        }

        $data = $this->cleanUser(Db::name('user')->where('user_id', $user->user_id)->find());
        $data['is_vip'] = $this->isVipValid($data);
        $token = $this->setToken((int) $user->user_id);

        return $this->ok([
            'code'     => 200,
            'status'   => 200,
            'token'    => $token,
            'data'     => $data,
            'userinfo' => $data,
        ], '登录成功');
    }

    /** 短信服务是否已配置（聚合 / 极速 / 阿里，任一可用即可） */
    private function smsServiceConfigured(): bool
    {
        if (config('my.juhe_sms_key') && config('my.juhe_sms_tempCode')) return true;
        if (config('my.jisu_sms_key') && config('my.jisu_sms_tempCode')) return true;
        if (config('my.ali_sms_accessKeyId') && config('my.ali_sms_accessKeySecret')
            && config('my.ali_sms_signname') && config('my.ali_sms_tempCode')) return true;

        return false;
    }

    /** 邀请新用户奖励：后台配置 invite_score 才发放（未配置保持原有行为：不发） */
    private function awardInviteScore(int $inviterId, int $newUserId): void
    {
        if ($inviterId <= 0 || $inviterId === $newUserId) {
            return;
        }
        $score = MiniConfig::num('invite_score', 0);
        if ($score <= 0 || !UserModel::find($inviterId)) {
            return;
        }

        UserModel::addScore($inviterId, $score, 3, '邀请新用户奖励', 0, '', $newUserId);
    }

    /**
     * 刷新用户信息（原版：userinfo = res.data，token = res.token）
     */
    public function refreshUserInfo()
    {
        $uid  = (int) $this->request->userInfo;
        $user = $this->cleanUser(Db::name('user')->where('user_id', $uid)->find());
        if (!$user) {
            throw new ValidateException('用户不存在');
        }
        $user['is_vip'] = $this->isVipValid($user);

        return $this->ok([
            'code'     => 200,
            'token'    => $this->setToken($uid),
            'data'     => $user,
            'userinfo' => $user,
            'is_vip'   => $user['is_vip'],
        ]);
    }

    /**
     * 保存资料（原版：200 == res.code）
     */
    public function saveProfile()
    {
        $uid  = (int) $this->request->userInfo;
        $user = UserModel::find($uid);
        if (!$user) {
            throw new ValidateException('用户不存在');
        }

        $fields = ['nickname', 'headimg', 'user_sign', 'user_background', 'realname', 'wechat'];
        foreach ($fields as $f) {
            $v = $this->request->param($f, null);
            if ($v !== null) {
                $user->$f = $v;
            }
        }
        $user->update_time = time();
        $user->save();

        $data = $this->cleanUser($user->toArray());

        return $this->ok([
            'code'     => 200,
            'data'     => $data,
            'userinfo' => $data,
            'token'    => $this->setToken($uid),
        ], '保存成功');
    }

    /**
     * 查询用户（公开资料）
     * 原版：friend = res（直接读 res.user_sign 等）
     */
    public function find()
    {
        $userId = (int) $this->request->param('user_id', 0);
        if ($userId <= 0) {
            throw new ValidateException('缺少 user_id');
        }
        $user = Db::name('user')->where('user_id', $userId)
            ->field('user_id,nickname,headimg,user_sign,user_background,is_author,is_spread,vip_id,expiretime,create_time')
            ->find();
        if (!$user) {
            throw new ValidateException('用户不存在');
        }

        $data = $user;
        $data['userinfo'] = $data;

        return $this->ok($data);
    }

    /**
     * 开发期模拟登录（仅 pay_mock=true 可用）
     */
    public function mockLogin()
    {
        if (!AppWechatConfig::payMock((int) $this->appId)) {
            throw new ValidateException('模拟登录未开启');
        }

        $userId = (int) $this->request->param('user_id', 0);
        $user   = $userId > 0 ? UserModel::find($userId) : null;

        if (!$user) {
            $user = UserModel::where('openid', 'mock_openid_1')->find();
        }
        if (!$user) {
            $user = new UserModel();
            $user->openid      = 'mock_openid_1';
            $user->nickname    = '测试用户';
            $user->tenant_id   = 1;
            $user->app_id      = $this->appId;
            $user->create_time = time();
            $user->save();
        }

        $token = $this->setToken($user->user_id);
        $data  = $this->cleanUser($user->toArray());

        return $this->ok([
            'code'     => 200,
            'status'   => 200,
            'token'    => $token,
            'data'     => $data,
            'userinfo' => $data,
        ], '模拟登录成功');
    }

    /**
     * 获取微信手机号（原版读 res.phoneNumber）
     */
    public function getUserMobile()
    {
        $uid  = (int) $this->request->userInfo;
        $code = (string) $this->request->param('code', '');

        if ($code === '') {
            throw new ValidateException('缺少 code');
        }

        // 双轨：后台【小程序配置】优先，未配置回落 config/my.php
        $appid  = MiniConfig::miniAppId();
        $secret = MiniConfig::miniAppSecret();
        if (!$appid || !$secret) {
            throw new ValidateException('小程序 appid/secret 未配置');
        }

        $token = $this->getAccessToken($appid, $secret);
        if (!$token) {
            throw new ValidateException('获取 access_token 失败');
        }

        $url  = 'https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=' . $token;
        $res  = $this->httpPost($url, json_encode(['code' => $code], JSON_UNESCAPED_UNICODE));
        $data = json_decode($res, true);

        $phone = $data['phone_info']['purePhoneNumber'] ?? '';
        if ($phone === '') {
            throw new ValidateException('获取手机号失败：' . ($data['errmsg'] ?? 'unknown'));
        }

        $user = UserModel::find($uid);
        if ($user) {
            $user->mobilephone = $phone;
            $user->save();
        }

        return $this->ok([
            'phoneNumber' => $phone,
            'mobilephone' => $phone,
            'purePhoneNumber' => $phone,
        ]);
    }

    /**
     * 用户名是否已存在（原版：200 == res.data.status）
     */
    public function isUsernameExist()
    {
        $username = trim((string) $this->request->param('username', ''));
        if ($username === '') {
            throw new ValidateException('请输入用户名');
        }

        $exists = Db::name('user')->where('username', $username)->count() > 0;

        return $this->ok([
            'data' => [
                'status' => $exists ? 0 : 200,
                'msg'    => $exists ? '用户名已存在' : '',
            ],
            'is_exist' => $exists ? 1 : 0,
        ]);
    }

    /**
     * 积分升级会员（原版传 user_id / vip_id）
     */
    public function upgradeUser()
    {
        // 积分兑换会员：iOS 来源仅记录端标识，不做拦截
        $this->recordIOSPurchase();

        $uid  = (int) $this->request->userInfo;
        $user = UserModel::find($uid);
        if (!$user) {
            throw new ValidateException('用户不存在');
        }

        $vipId = (int) $this->request->param('vip_id', 0);

        if ($vipId > 0) {
            $target = Db::name('vip')->where('vip_id', $vipId)->where('status', 1)->find();
            if (!$target) {
                throw new ValidateException('会员套餐不存在');
            }
            if ((float) $user->user_score < (float) $target['upgrade_condi']) {
                throw new ValidateException('积分不足，无法升级');
            }
        } else {
            $target = Db::name('vip')
                ->where('status', 1)
                ->where('upgrade_condi', '<=', (float) $user->user_score)
                ->order('level desc')->find();
            if (!$target) {
                throw new ValidateException('积分不足，无法升级');
            }
        }

        if ((int) $target['vip_id'] === (int) $user->vip_id) {
            throw new ValidateException('当前已是该等级');
        }

        $orinVipId = (int) $user->vip_id;
        $cost      = (float) $target['upgrade_condi'];

        Db::transaction(function () use ($user, $target, $uid, $orinVipId, $cost) {
            $user->vip_id      = $target['vip_id'];
            $user->expiretime  = time() + (int) $target['days'] * 86400;
            $user->update_time = time();
            $user->save();

            UserModel::addScore($uid, -$cost, 6, '积分升级会员：' . $target['name']);

            Db::name('user_upgrade')->insert([
                'user_id'     => $uid,
                'orin_vip_id' => $orinVipId,
                'new_vip_id'  => $target['vip_id'],
                'user_score'  => $cost,
                'tenant_id'   => $user->tenant_id ?: 1,
                'create_time' => time(),
            ]);
        });

        return $this->ok([
            'code'       => 200,
            'vip_id'     => (int) $target['vip_id'],
            'vip_name'   => (string) $target['name'],
            'expiretime' => (int) $user->expiretime,
            'token'      => $this->setToken($uid),
        ], '升级成功');
    }

    /**
     * 我的下线列表（原版读 res.childTotal + res.data）
     */
    public function findSpreadUserList()
    {
        $uid      = (int) $this->request->userInfo;
        $page     = max(1, (int) $this->request->param('page', 1));
        $limit    = min(50, max(1, (int) $this->request->param('limit', 10)));
        $userType = (int) $this->request->param('user_type', 1);

        $where = [['pid', '=', $uid]];
        // user_type=2 时只看已成为推广员的下线
        if ($userType === 2) {
            $where[] = ['is_spread', '=', 1];
        }

        $total = Db::name('user')->where($where)->count();
        $list  = Db::name('user')->where($where)
            ->field('user_id,nickname,headimg,is_spread,is_author,vip_id,create_time')
            ->order('user_id desc')->page($page, $limit)->select()->toArray();

        return $this->ok([
            'data'       => $list,
            'total'      => $total,
            'childTotal' => $total,
        ]);
    }

    // ---------------- 内部 ----------------

    /**
     * code 换 openid 并登录/注册，返回用户数组
     * 未配置 appid/secret 且开启 pay_mock 时，退化为开发期模拟用户，保证联调可用
     */
    private function loginByCode(): array
    {
        $code = trim((string) $this->request->param('code', ''));
        if ($code === '') {
            throw new ValidateException('缺少 code');
        }

        $openid = $this->codeToOpenid($code);

        if ($openid === '') {
            // 开发期兜底
            if (!AppWechatConfig::payMock((int) $this->appId)) {
                throw new ValidateException('小程序 appid/secret 未配置，无法登录');
            }
            $openid = 'mock_openid_1';
        }

        $user = UserModel::where('openid', $openid)->find();

        if (!$user) {
            $user = new UserModel();
            $user->openid      = $openid;
            $user->unionid     = '';
            $user->nickname    = (string) $this->request->param('nickname', '微信用户');
            $user->headimg     = (string) $this->request->param('headimg', '');
            $user->pid         = (int) $this->request->param('pid', 0);
            $user->app_id      = $this->appId;
            $user->create_time = time();
            $user->save();

            $this->awardInviteScore((int) $user->pid, (int) $user->user_id);
        } else {
            $dirty = false;
            $nickname = (string) $this->request->param('nickname', '');
            $headimg  = (string) $this->request->param('headimg', '');
            if ($nickname) { $user->nickname = $nickname; $dirty = true; }
            if ($headimg)  { $user->headimg  = $headimg;  $dirty = true; }
            if ($dirty) {
                $user->update_time = time();
                $user->save();
            }
        }

        $data = $this->cleanUser(Db::name('user')->where('user_id', $user->user_id)->find());
        $data['is_vip'] = $this->isVipValid($data);

        return $data;
    }

    /** code 换 openid（失败返回空串，不抛错，便于开发期兜底） */
    private function codeToOpenid(string $code): string
    {
        if ($code === '') {
            return '';
        }
        // 双轨：后台【小程序配置】优先，未配置回落 config/my.php
        $appid  = MiniConfig::miniAppId();
        $secret = MiniConfig::miniAppSecret();
        if (!$appid || !$secret) {
            return '';
        }

        $url = 'https://api.weixin.qq.com/sns/jscode2session?appid=' . $appid
            . '&secret=' . $secret . '&js_code=' . urlencode($code) . '&grant_type=authorization_code';
        $res = json_decode($this->httpGet($url), true);

        return (string) ($res['openid'] ?? '');
    }

    private function isVipValid(array $user): int
    {
        $vipId = (int) ($user['vip_id'] ?? 0);
        $exp   = (int) ($user['expiretime'] ?? 0);

        return ($vipId > 0 && $exp > time()) ? 1 : 0;
    }

    private function getAccessToken(string $appid, string $secret): string
    {
        $cacheKey = 'wx_access_token_' . $appid;
        $token    = Cache::get($cacheKey);
        if ($token) {
            return $token;
        }

        $url = 'https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential'
            . '&appid=' . $appid . '&secret=' . $secret;
        $res = json_decode($this->httpGet($url), true);
        if (empty($res['access_token'])) {
            return '';
        }

        Cache::set($cacheKey, $res['access_token'], (int) ($res['expires_in'] ?? 7200) - 200);

        return $res['access_token'];
    }

    private function httpPost(string $url, string $body): string
    {
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL            => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $body,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        ]);
        $res = curl_exec($ch);
        $err = curl_error($ch);
        curl_close($ch);
        if ($res === false) {
            throw new ValidateException('请求微信失败：' . $err);
        }

        return $res;
    }

    private function httpGet(string $url): string
    {
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL            => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 10,
        ]);
        $res = curl_exec($ch);
        $err = curl_error($ch);
        curl_close($ch);
        if ($res === false) {
            throw new ValidateException('请求微信失败：' . $err);
        }

        return $res;
    }
}
