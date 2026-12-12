<?php
/**
 * ============================================================================
 * * COPYRIGHT 2016-2019 xhadmin.com , and all rights reserved.
 * * WEBSITE: http://www.xhadmin.com;
 * ----------------------------------------------------------------------------
 * This is not a free software!You have not used for commercial purposes in the
 * premise of the program code to modify and use; and publication does not allow
 * any form of code for any purpose.
 * ============================================================================
 * Author: 寒塘冷月 QQ：274363574
 */
 
namespace app\admin\controller;
use app\admin\service\AppContext;
use think\exception\ValidateException;
use think\facade\Cache;
use think\facade\Log;

class Login extends Admin
{
	
	//用户登录
    public function index(){
		if (!$this->request->isPost()) {
            return view('index');
        } else {
			$postField = 'username,password,verify,key';
			$data = $this->request->only(explode(',',$postField),'post',null);
			if(config('my.login_captcha', true) && $this->captchaEnabled()){
				// 优先用前端回传的 key（captcha 的缓存名），老页面则回退到 session
				$ckey = $data['key'] ?: session('captcha_key');
				$ccode = $ckey ? Cache::get($ckey) : null;
				if(!$ckey || !$ccode || strtolower(trim($data['verify'] ?? '')) !== strtolower((string)$ccode)){
					throw new ValidateException('验证码错误');
				}
				Cache::delete($ckey);
			}
            if($this->checkLogin($data)){
				// 登录页用 axios 提交，按 {status,msg,success_url} 返回 JSON 才能触发前端跳转
				if($this->request->isAjax() || $this->request->isJson()){
					return json(['status'=>200, 'msg'=>'登录成功', 'success_url'=>(string) url('admin/Index/index')]);
				}
				$this->success('登录成功', url('admin/Index/index'));
			}
        }
    }
	
    //验证登录
    private function checkLogin($data){	
		$where['a.username'] = $data['username'];
		$where['a.password'] = md5($data['password'].config('my.password_secrect'));
		try{
			$info = db('admin_user')->alias('a')->join('role b', 'a.role_id = b.role_id')->field('a.admin_user_id as user_id,a.nickname as name,a.username,a.username as user,a.status,a.role_id as user_role_ids,b.role_id,b.name as role_name,b.status as role_status')->where($where)->find();
		}catch(\Exception $e){
			abort(config('my.error_log_code'),$e->getMessage());
		}
		
		if(!$info){
			throw new ValidateException("请检查用户名或者密码");
		}
		if(!($info['status']) || !($info['role_status'])){
			throw new ValidateException("该账户被禁用");
		}
        
		// 视图模板用 {:implode(',',session('admin.access'))} 拼接权限串，必须是数组
		$access = db("access")->where('role_id','in',$info['user_role_ids'])->column('purviewval');
		$info['access'] = array_values(array_unique($access));
		$info['nodes']  = $info['access'];
		
        session('admin', $info);
		session('admin_sign', data_auth_sign($info));

		// 写入多应用上下文：超管全量启用应用，普通账号仅授权应用；一个都没有则拒绝登录
		if (!AppContext::load((int) $info['user_id'], (int) $info['role_id'])) {
			session('admin', null);
			session('admin_sign', null);
			throw new ValidateException('该账号未授权任何应用，请联系管理员');
		}

		event('LoginLog',$info);	//写入登录日志
		
        return true;
    }
	
	//验证码（返回 JSON：img 为 base64 data URI，key 用于提交校验）
	public function verify(){
		$expire    = (int) config('captcha.expire', 1800);
		$siteTitle = config('xhadmin.site_title') ?: (config('xhadmin.site_name') ?: '星辰微库后台');

		// 验证码开关（本地调试可用 .env 的 ADMIN_LOGIN_CAPTCHA=false 关闭）；GD 不可用时也无法出图
		$captchaOn = (bool) config('my.login_captcha', true);
		if (!$captchaOn || !$this->captchaEnabled()) {
			if ($captchaOn) {
				// 开关是开的但缺 GD：静默降级会让登录页看不到验证码，这里留痕便于排查
				Log::warning('后台登录验证码已跳过：PHP 缺少 GD 扩展（function_exists("imagecreate") 为 false）');
			}
			return json([
				'status'        => 200,
				'msg'           => 'ok',
				'verify_status' => false,
				'site_title'    => $siteTitle,
				'success_url'   => (string) url('admin/Index/index'),
				'data'          => ['img' => '', 'key' => ''],
			]);
		}

		// 紧凑排版自绘（图片 132x44，字号 23，前端 120x40 显示几乎不缩放，字更清晰）
		$own = $this->buildCaptchaImage();
		if ($own) {
			Cache::set($own['key'], $own['code'], $expire);
			session('captcha_key', $own['key']);

			return json([
				'status'        => 200,
				'msg'           => 'ok',
				'verify_status' => (bool) config('my.login_captcha', true),
				'site_title'    => $siteTitle,
				'success_url'   => (string) url('admin/Index/index'),
				'data'          => ['img' => $own['img'], 'key' => $own['key']],
			]);
		}

		// 兜底：无 GD 时走 think-captcha 原生实现
		$code = captcha();

		if (!is_array($code) || empty($code['img'])) {
			return json(['status' => 201, 'msg' => '验证码生成失败']);
		}

		session('captcha_key', $code['key']);

		return json([
			'status'        => 200,
			'msg'           => 'ok',
			'verify_status' => (bool) config('my.login_captcha', true),
			'site_title'    => $siteTitle,
			'success_url'   => (string) url('admin/Index/index'),
			'data'          => ['img' => $code['img'], 'key' => (string) $code['key']],
		]);
	}

	/**
	 * GD 扩展是否可用：自绘验证码与 think-captcha 兜底都依赖 GD 的 imagecreate()
	 */
	private function captchaEnabled(): bool
	{
		return function_exists('imagecreate');
	}

	/**
	 * 自绘验证码：固定 132x44 画布，4 位字符等距排布，基线居中
	 * 校验沿用 captcha_check($key, $code)：值写入 Cache，键即返回给前端的 key
	 *
	 * @return array|null  失败（无 GD / 无字体）返回 null
	 */
	private function buildCaptchaImage(){
		if (!function_exists('imagecreatetruecolor') || !function_exists('imagettftext')) {
			return null;
		}

		$font = '';
		foreach (['C:/Windows/Fonts/arialbd.ttf', 'C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/dejavu/DejaVuLGCSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', root_path() . 'vendor/topthink/think-captcha/assets/ttfs/1.ttf'] as $f) {
			if (is_file($f)) {
				$font = $f;
				break;
			}
		}
		if (!$font) {
			return null;
		}

		$chars = '2345678abcdefhijkmnpqrstuvwxyz';
		$len   = 4;
		$code  = '';
		for ($i = 0; $i < $len; $i++) {
			$code .= $chars[mt_rand(0, strlen($chars) - 1)];
		}

		$w        = 132;
		$h        = 44;
		$fontSize = 23;

		$im = imagecreatetruecolor($w, $h);
		imagefill($im, 0, 0, imagecolorallocate($im, 243, 251, 254));

		// 干扰线
		for ($i = 0; $i < 2; $i++) {
			$c = imagecolorallocate($im, mt_rand(185, 215), mt_rand(195, 220), mt_rand(205, 230));
			imageline($im, 0, mt_rand(2, $h - 2), $w, mt_rand(2, $h - 2), $c);
		}
		// 干扰点
		for ($i = 0; $i < 50; $i++) {
			$c = imagecolorallocate($im, mt_rand(180, 220), mt_rand(190, 225), mt_rand(200, 235));
			imagesetpixel($im, mt_rand(0, $w - 1), mt_rand(0, $h - 1), $c);
		}

		// 字符：起点 12，步长 29，基线 31，轻微抖动与倾斜
		for ($i = 0; $i < $len; $i++) {
			$c = imagecolorallocate($im, mt_rand(10, 110), mt_rand(10, 110), mt_rand(10, 110));
			imagettftext(
				$im,
				$fontSize,
				mt_rand(-10, 10),
				12 + $i * 29 + mt_rand(-2, 2),
				31 + mt_rand(-2, 3),
				$c,
				$font,
				$code[$i]
			);
		}

		ob_start();
		imagepng($im);
		$png = ob_get_clean();
		imagedestroy($im);

		return [
			'key'  => 'captcha_' . md5(uniqid((string) mt_rand(), true)),
			'code' => $code,
			'img'  => 'data:image/png;base64,' . base64_encode($png),
		];
	}

	//退出
    public function out(){
        session('admin', null);
		AppContext::clear();
        return redirect(url('admin/Login/index'));
    }

	//退出（container 顶部退出按钮调用，返回 JSON）
	public function logout(){
		session('admin', null);
		session('admin_sign', null);
		AppContext::clear();
		return json(['status' => 200, 'msg' => '已退出']);
	}
	
}
