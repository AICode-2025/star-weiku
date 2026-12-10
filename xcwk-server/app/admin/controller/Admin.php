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
use think\exception\FuncNotFoundException;
use think\exception\HttpResponseException;
use think\exception\ValidateException;
use app\BaseController;

class Admin extends BaseController
{
	/** 当前应用ID（由应用上下文注入，业务代码只读） */
	protected $appId = 0;

	public function initialize(){
		$controller = $this->request->controller();
		$action = $this->request->action();
		$app = app('http')->getName();
		
		$admin = session('admin');
        $userid = session('admin_sign') == data_auth_sign($admin) ? $admin['user_id'] : 0;
		
        if( !$userid && ( $app <> 'admin' || $controller <> 'Login' )){
			echo '<script type="text/javascript">window.parent.frames.location.href="'.url('admin/Login/index').'";</script>';exit();
        }

		if ($userid) {
			$this->initAppContext($admin, $controller);
		}

		$url =  "{$app}/{$controller}/{$action}";
		// App 的上下文入口不属于业务节点，不做角色节点校验
		$nodeExempt = $controller === 'App' && in_array($action, ['index', 'options', 'switch'], true);
		if(!$nodeExempt && session('admin.role_id') <> 1 && !in_array($url,config('my.nocheck')) && $action !== 'getExtends' && $controller <> 'FormData'){	
			if(!in_array($url,session('admin.nodes'))){
				throw new ValidateException ('你没操作权限');
			}
		}
		
		event('DoLog');
		
		$list = db("config")->cache(true,60)->column('data','name');
		config($list,'xhadmin');
	}

	/**
	 * 应用上下文校验（方案 3.9 顺序：应用权 → 伪造 app_id → 功能开关）
	 * 校验失败统一 403 + 明确文案，便于排障
	 */
	private function initAppContext(array $admin, string $controller)
	{
		// 旧会话没有应用上下文时自动补齐，避免升级后全部 403
		if (AppContext::id() <= 0) {
			AppContext::load((int) $admin['user_id'], (int) $admin['role_id']);
		}

		$this->appId = AppContext::id();

		// 1) 应用访问权
		if (!in_array($this->appId, AppContext::allowed(), true)) {
			$this->deny403('无权访问该应用，请重新登录或联系管理员');
		}

		// 2) 除切换接口外，请求参数里的 app_id 一律不认；与当前应用不一致即视为伪造
		$paramAppId = $this->request->param('app_id', null);
		if ($controller !== 'App' && $paramAppId !== null && $paramAppId !== '' && (int) $paramAppId !== $this->appId) {
			$this->deny403('应用参数不合法');
		}

		// 3) 功能开关（系统入口不校验；超管同样受约束）
		if (!in_array($controller, ['Login', 'Index', 'App', 'Base'], true)) {
			$featureKey = AppContext::featureOf($controller);
			if ($featureKey !== '' && !AppContext::featureEnabled($featureKey)) {
				$this->deny403('该应用未开通此模块');
			}
		}
	}

	/**
	 * 统一 403 输出：HTTP 403 + {status:403,msg}
	 * 不用 abort()：框架异常接管把 HttpException 归到 RuntimeException，GET 会变成 500
	 */
	protected function deny403(string $msg)
	{
		throw new HttpResponseException(json(['status' => 403, 'msg' => $msg])->code(403));
	}
	
	public function __call($method, $args){
        throw new FuncNotFoundException('方法不存在',$method);
    }

}
