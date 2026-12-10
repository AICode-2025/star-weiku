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
use app\admin\service\Cms\PositionService;
use app\admin\model\Cms\Position as PositionModel;
use app\admin\controller\Admin;
use think\exception\ValidateException;

class Position extends Admin {


	/*推荐位管理*/
	function index(){
		if (!$this->request->isPost()){
			return view('cms/position/index');
		}else{
			$limit  = $this->request->post('limit', 0, 'intval');
			$offset = $this->request->post('offset', 0, 'intval');
			$page   = (int)$this->request->post('page', 0);
			if($page <= 0) $page = $limit > 0 ? floor($offset / $limit) + 1 : 1;

			$where['title'] = $this->request->param('title', '', 'serach_in');
			$orderby = 'position_id desc';
			$field = 'position_id,title';
			
			$res = PositionService::indexList(formatWhere($where),$field,$orderby,$limit,$page);
			return json([
				'status' => 200,
				'msg'    => 'ok',
				'data'   => ['data'=>$res['rows'],'total'=>$res['total'],'page'=>$page,'limit'=>$limit],
			]);
		}
	}
	
	/*修改排序*/
	function updateExt(){
		$postField = 'position_id,sortid';
		$data = $this->request->only(explode(',',$postField),'post',null);
		if(!$data['position_id']) $this->error('参数错误');
		PositionModel::update($data);
		return json(['status'=>200,'msg'=>'操作成功']);
	}

	/*添加*/
	function add(){
		if (!$this->request->isPost()){
			return view('cms/position/add');
		}else{
			$data = $this->request->post();
			try{
				PositionService::add($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'添加成功']);
		}
	}

	/*编辑信息（弹窗）*/
	function getUpdateInfo(){
		$position_id = $this->request->post('position_id', 0, 'intval');
		if(empty($position_id)) return json(['status'=>400,'msg'=>'参数错误']);
		$info = PositionModel::find($position_id);
		if(empty($info)) return json(['status'=>404,'msg'=>'数据不存在']);
		return json(['status'=>200,'msg'=>'ok','data'=>$info->toArray()]);
	}

	/*修改*/
	function update(){
		if (!$this->request->isPost()){
			$position_id = $this->request->get('position_id','','intval');
			if(!$position_id) $this->error('参数错误');
			$this->view->assign('info',checkData(PositionModel::find($position_id)));
			return view('cms/position/update');
		}else{
			$data = $this->request->post();
			try{
				PositionService::update($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'修改成功']);
		}
	}

	/*删除*/
	function delete(){
		$idx =  $this->request->post('position_id', '', 'serach_in');
		if(!$idx) return json(['status'=>400,'msg'=>'参数错误']);
		PositionModel::destroy(['position_id'=>explode(',',(string)$idx)]);
		return json(['status'=>200,'msg'=>'操作成功']);
	}



}
