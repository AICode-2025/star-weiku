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
use app\admin\service\UserService;
use app\admin\service\RoleService;
use app\admin\service\Cms\CatagoryService;
use app\admin\model\User;
use app\admin\model\Role;
use think\facade\Db;
use think\exception\ValidateException;

class Base extends Admin
{
   
	//系统配置
    function config(){
		if (!$this->request->isPost()){
			$info = db("config")->column('data','name');
			$this->view->assign('info',checkData($info,false));
			$this->view->assign('themesList',CatagoryService::tplList(''));
			return view('base/config');
		}else{
			$data = $this->request->post();
			try{
				$info = db("config")->column('data','name');
				foreach ($data as $key => $value) {
					if(array_key_exists($key,$info)){
						db("config")->where(['name'=>$key])->update(['data'=>$value]);
					}else{
						db("config")->insert(['name'=>$key,'data'=>$value]);
					}
				}
			}catch(\Exception $e){
				abort(config('error_log_code'),$e->getMessage());
			}
            return json(['status'=>200,'msg'=>'修改成功']);
		}
	}

    //修改密码
    public function password(){
	    if (!$this->request->isPost()){	
			return view('password');
		}else{
			$password = $this->request->post('password','','trim');
			$data['admin_user_id'] = session('admin.user_id');
			$data['password'] = md5($password.config('my.password_secrect'));
			try{
				db('admin_user')->where('admin_user_id',$data['admin_user_id'])->update(['password'=>$data['password']]);
			}catch(\Exception $e){
				abort(config('error_log_code'),$e->getMessage());
			}
            return json(['status'=>200,'msg'=>'修改成功']);
		}
    }

	//重置当前登录账号密码（弹窗）
	public function resetPwd(){
		$pwd = (string) $this->request->post('password', '');
		if ($pwd === '') {
			throw new ValidateException('密码不能为空');
		}
		if (strlen($pwd) < 6) {
			throw new ValidateException('密码长度不能少于6位');
		}

		db('admin_user')->where('admin_user_id', session('admin.user_id'))
			->update(['password' => md5($pwd . config('my.password_secrect'))]);

		return json(['status' => 200, 'msg' => '密码修改成功']);
	}

	public function auth(){
		if (!$this->request->isAjax()){
			$role_id = $this->request->get('role_id','','intval');
			$info = Role::find($role_id);
			$parentInfo = Role::find($info->pid);
			$parentAccess = db("access")->where('role_id',$parentInfo->role_id)->column('purviewval','id');	//父角色俱备的权限
			$access = db("access")->where('role_id',$role_id)->column('purviewval','id');	//当前角色的权限
			$nodes = $this->getNodes(0,$access,$parentAccess,$info);
			return view('auth',['nodes'=>json_encode($nodes)]);
		}else{
			$role_id = $this->request->post('role_id','','intval');
			$purval = $this->request->post('idx','','strval');
			db('access')->where('role_id',$role_id)->delete();
			foreach($purval as $val){
				$data = ['purviewval'=>$val,'role_id'=>$role_id];				
				db('access')->insert($data);								
			}
			return json(['status'=>'00','message'=>'设置成功']);
		}
	}
	
	public function getNodes($pid,$access,$parentAccess,$info){
		$list = db("node")->where('pid',$pid)->order('sortid asc')->select()->toArray();
		if($list){
			foreach($list as $key=>$val){
				$selectStatus = false;
				$url = $val['val'];
				if(in_array($url,$access)){
					$selectStatus = true;
				}
				if(in_array($url,$parentAccess) || empty($info['pid']) || $info['pid'] == 1){
					$menus[$key]['text'] = $val['title'].' '.$url;
					$menus[$key]['state'] = ['opened'=>true,'selected'=>$selectStatus];
					$menus[$key]['a_attr'] = ['data-id'=>$url];
					$sublist = db("node")->where('pid',$val['id'])->order('sortid asc')->select()->toArray();
					if($sublist){
						$menus[$key]['children'] = $this->getNodes($val['id'],$access,$parentAccess,$info);
					}
					if($val['id'] == 258){
						$menus[$key]['children'] = $this->getFormList($access,$parentAccess,$info);
					}
				}
			}
		}
		return array_values($menus);
	}
	
	
	//获取表单菜单
	public function getFormList($access,$parentAccess,$info){
		$menulist = db("extend")->where(['status'=>1,'type'=>2])->order('sortid desc,extend_id desc')->select()->toArray();
		foreach($menulist as $key=>$val){
			$selectStatus = false;
			$url = '/admin/FormData/index.html?extend_id='.$val['extend_id'];
			if(in_array($url,$access)){
				$selectStatus = true;
			}
			if(in_array($url,$parentAccess) || empty($info['pid']) || $info['pid'] == 1){
				$menu[$key]['text'] = $val['title'].' '.$url;
				$menu[$key]['state'] = ['opened'=>true,'selected'=>$selectStatus];
				$menu[$key]['a_attr'] = ['data-id'=>$url];
			}
		}
		return array_values($menu);
	}

	/**
	 * 左侧菜单（container/left.html 调用）
	 * 返回 [{title,url,icon,children}]
	 */
	public function getMenu()
	{
		$roleId = (int) session('admin.role_id');
		$nodes  = Db::name('node')->where('status', 1)->order('sortid asc,id asc')->select()->toArray();

		// 按当前应用功能开关过滤：菜单 feature_key 命中已关闭模块则隐藏（空=通用）
		$disabled = AppContext::disabledFeatures();
		if ($disabled) {
			$nodes = array_values(array_filter($nodes, function ($node) use ($disabled) {
				$key = trim((string) ($node['feature_key'] ?? ''));
				return $key === '' || !in_array($key, $disabled, true);
			}));
		}

		if ($roleId !== 1) {
			$access = Db::name('access')->where('role_id', $roleId)->column('purviewval');
			$access = array_filter(array_map('strval', $access));
			$nodes  = $this->filterNodesByAccess($nodes, $access);
		}

		return json(['status' => 200, 'msg' => 'ok', 'data' => $this->buildMenuTree($nodes, 0)]);
	}

	/**
	 * 角色授权树（role/add.js 调用）
	 * 返回 {status:200, menus:[{title,access,children}]}
	 */
	public function getRoleMenus()
	{
		$nodes = Db::name('node')->where('status', 1)->order('sortid asc,id asc')->select()->toArray();

		return json(['status' => 200, 'msg' => 'ok', 'menus' => $this->buildRoleTree($nodes, 0)]);
	}

	/** 清除缓存 */
	public function clearCache()
	{
		try {
			deldir(app()->getRootPath() . 'runtime/admin');
			deldir(app()->getRootPath() . 'runtime/cache');
		} catch (\Exception $e) {
			return json(['status' => 400, 'msg' => $e->getMessage()]);
		}

		return json(['status' => 200, 'msg' => '缓存已清除']);
	}

	/** 删除上传文件（仅允许 public/uploads 下） */
	public function deleteFile()
	{
		$files = $this->request->param('filepath', $this->request->param('file', ''));
		$files = is_array($files) ? $files : explode(',', (string) $files);

		$root   = app()->getRootPath() . 'public';
		$upload = realpath($root . DIRECTORY_SEPARATOR . 'uploads');
		$deleted = 0;

		foreach ($files as $file) {
			$file = trim((string) $file);
			if ($file === '') {
				continue;
			}
			$path = realpath($root . DIRECTORY_SEPARATOR . ltrim(str_replace('\\', '/', $file), '/'));
			if ($path && $upload && strpos($path, $upload) === 0 && is_file($path)) {
				@unlink($path);
				$deleted++;
			}
		}

		return json(['status' => 200, 'msg' => '已删除 ' . $deleted . ' 个文件']);
	}

	/** 节点转菜单树 */
	private function buildMenuTree(array $nodes, int $pid): array
	{
		$tree = [];
		foreach ($nodes as $node) {
			if ((int) $node['pid'] !== $pid || (int) $node['is_menu'] !== 1) {
				continue;
			}

			$children = $this->buildMenuTree($nodes, (int) $node['id']);
			$url      = trim((string) $node['val']);

			// 站内地址走 url() 补全；绝对地址（如 https://...）原样返回，避免拼成 /https://...
			if ($url === '' || $url === '#') {
				$menuUrl = '#';
			} elseif (preg_match('#^(https?:)?//#i', $url)) {
				$menuUrl = $url;
			} else {
				$menuUrl = (string) url('/' . ltrim($url, '/'));
			}

			$item     = [
				'id'    => (int) $node['id'],
				'title' => $node['title'],
				'icon'  => $node['icon'] ?: 'bx bx-grid-alt',
				'url'   => $children ? '#' : $menuUrl,
			];
			if ($children) {
				$item['children'] = $children;
			}
			$tree[] = $item;
		}

		return $tree;
	}

	/** 节点转授权树 */
	private function buildRoleTree(array $nodes, int $pid): array
	{
		$tree = [];
		foreach ($nodes as $node) {
			if ((int) $node['pid'] !== $pid) {
				continue;
			}

			$item = [
				'title'  => $node['title'],
				'access' => trim((string) $node['val']),
			];
			$children = $this->buildRoleTree($nodes, (int) $node['id']);
			if ($children) {
				$item['children'] = $children;
			}
			$tree[] = $item;
		}

		return $tree;
	}

	/** 非超级管理员：仅保留有权限的节点及其父级 */
	private function filterNodesByAccess(array $nodes, array $access): array
	{
		$byId = [];
		foreach ($nodes as $node) {
			$byId[(int) $node['id']] = $node;
		}

		$keep = [];
		foreach ($nodes as $node) {
			if (in_array(trim((string) $node['val']), $access, true)) {
				$id = (int) $node['id'];
				while ($id && isset($byId[$id]) && !isset($keep[$id])) {
					$keep[$id] = true;
					$id = (int) $byId[$id]['pid'];
				}
			}
		}

		$out = [];
		foreach ($nodes as $node) {
			if (isset($keep[(int) $node['id']])) {
				$out[] = $node;
			}
		}

		return $out;
	}

	//清除缓存 出去session缓存
	public function clearData(){
		try{
			deldir(app()->getRootPath().'runtime/admin');
			deldir(app()->getRootPath().'runtime/index');
		}catch(\Exception $e){
			return json(['status'=>'01','msg'=>$e->getMessage()]);
		}
		return json(['status'=>200,'msg'=>'删除成功']);
	}
	
	//字体图标选择器
    public function icon(){
        $field =input('param.field','','strval');
		$this->view->assign('field',$field);
		return view('icon');
    }
}
