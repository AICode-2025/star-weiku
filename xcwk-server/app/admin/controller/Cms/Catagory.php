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
 
namespace app\admin\controller\Cms;
use app\admin\service\Cms\CatagoryService;
use app\admin\model\Cms\Catagory as CatagoryModel;
use app\admin\controller\Admin;
use think\exception\ValidateException;

class Catagory extends Admin {


	/*栏目管理*/
	function index(){
		if (!$this->request->isPost()){
			return view('cms/catagory/index');
		}else{
			$limit  = $this->request->post('limit', 0, 'intval');
			$offset = $this->request->post('offset', 0, 'intval');
			$page   = (int)$this->request->post('page', 0);
			if($page <= 0) $page = $limit > 0 ? floor($offset / $limit) + 1 : 1;
			
			$where = [];
			$field = 'a.*,b.title as module_name';
			$orderby = 'sortid asc';
			
			$res = CatagoryService::indexList(formatWhere($where),$field,$orderby,$limit,$page);
			//行字段保持原样，仅按 pid 组装 children 供前端 el-table 树形表格展示（不再拼接 &nbsp;／├─ 前缀）
			$list = [];
			foreach($res['rows'] as $row){
				$row['menu'] = ['title'=>isset($row['module_name']) ? $row['module_name'] : ''];
				$list[] = $row;
			}
			$used = [];
			$rows = $this->formatTree($list,0,$used);
			//分页截断导致父级不在当前结果集时，孤立行按顶级展示，避免整行丢失
			foreach($list as $key=>$row){
				if(isset($used[$key])) continue;
				$children = $this->formatTree($list,(int)$row['class_id'],$used);
				if(!empty($children)) $row['children'] = $children;
				$rows[] = $row;
			}
			return json([
				'status' => 200,
				'msg'    => 'ok',
				'data'   => ['data'=>$rows,'total'=>$res['total'],'page'=>$page,'limit'=>$limit],
			]);
		}
	}

	/*按 pid 组装栏目树：行内字段全部保留，仅在有子栏目时追加 children；$used 记录已挂载行，便于识别孤立行*/
	private function formatTree($list,$pid=0,&$used=[]){
		$tree = [];
		foreach($list as $key=>$row){
			if(isset($used[$key]) || (int)$row['pid'] !== (int)$pid) continue;
			$used[$key] = true;
			$children = $this->formatTree($list,(int)$row['class_id'],$used);
			if(!empty($children)) $row['children'] = $children;
			$tree[] = $row;
		}
		return $tree;
	}

	/*修改排序*/
	function updateExt(){
		$postField = 'class_id,status,sortid';
		$data = $this->request->only(explode(',',$postField),'post',null);
		if(!$data['class_id']) $this->error('参数错误');
		try{
			CatagoryModel::update($data);
		}catch(\Exception $e){
			abort(config('my.error_log_code'),$e->getMessage());
		}
		return json(['status'=>200,'msg'=>'操作成功']);
	}

	/*添加*/
	function add(){
		if (!$this->request->isPost()){
			$class_id = $this->request->get('class_id','','intval');
			$info = CatagoryModel::find($class_id);
			$data = [];
			if($info){
				$data['type'] = $info->type;
				$data['list_tpl'] = $info->list_tpl;
				$data['detail_tpl'] = $info->detail_tpl;
				$data['pid'] = $info->class_id;
				$data['module_id'] = $info->module_id;
				$data['upload_config_id'] = $info->upload_config_id;
				$data['filepath'] = $info->filepath;
			}
			$default_themes = config('xhadmin.default_themes') ? config('xhadmin.default_themes') : 'index';
			$this->view->assign('info',$data);
			$this->view->assign('tpList',CatagoryService::tplList($default_themes));
			return view('cms/catagory/add');
		}else{
			$data = $this->request->post();
			try{
				CatagoryService::add($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'添加成功']);
		}
	}

	/*编辑信息（弹窗，type=1 添加 / type=2 修改）*/
	function getInfo(){
		$class_id = $this->request->post('class_id', 0, 'intval');
		$type = $this->request->post('type', 1, 'intval');
		$info = CatagoryModel::find($class_id);

		if($type == 2){
			if(empty($info)) return json(['status'=>404,'msg'=>'数据不存在']);
			$data = $info->toArray();
		}else{
			// 添加子栏目：返回父级记录（含 class_id），视图据此把 pid 设为父级 id
			if($info){
				$data = $info->toArray();
				$data['pid'] = $info->class_id;
				$data['class_name'] = '';
			}else{
				$data = new \stdClass();
			}
		}

		$default_themes = config('xhadmin.default_themes') ? config('xhadmin.default_themes') : 'index';
		return json([
			'status' => 200,
			'msg'    => 'ok',
			'data'   => $data,
			'tplList' => CatagoryService::tplList($default_themes) ?: [],
			'moduleList' => db('extend')->where(['type'=>1,'status'=>1])->field('extend_id as menu_id,title')->order('sortid asc,extend_id asc')->select()->toArray(),
			'uploadConfigList' => db('upload_config')->field('id,title')->order('id asc')->select()->toArray(),
		]);
	}

	/*修改*/
	function update(){
		if (!$this->request->isPost()){
			$class_id = $this->request->get('class_id','','intval');
			if(!$class_id) $this->error('参数错误');
			$default_themes = config('xhadmin.default_themes') ? config('xhadmin.default_themes') : 'index';
			$this->view->assign('tpList',CatagoryService::tplList($default_themes));
			$this->view->assign('info',checkData(CatagoryModel::find($class_id)));
			return view('cms/catagory/update');
		}else{
			$data = $this->request->post();
			if($data['class_id'] == $data['pid']) $this->error('当前分类不能作为父分类');
			try{
				CatagoryService::update($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'修改成功']);
		}
	}

	/*删除*/
	function delete(){
		$idx =  $this->request->post('class_id', '', 'serach_in');
		if(!$idx) return json(['status'=>400,'msg'=>'参数错误']);
		try{
			CatagoryModel::destroy(['class_id'=>explode(',',(string)$idx)]);
		}catch(\Exception $e){
			abort(config('my.error_log_code'),$e->getMessage());
		}
		return json(['status'=>200,'msg'=>'操作成功']);
	}
	
	//排序上下移动操作
	function setSort(){
		$class_id  = $this->request->post('class_id', 0, 'intval');
		$type  = $this->request->post('type', 0, 'intval');
		if(empty($class_id) || empty($type)) $this->error('参数错误');
		CatagoryService::setSort($class_id,$type);
		return json(['status'=>200,'msg'=>'操作成功']);
		
	}



}
