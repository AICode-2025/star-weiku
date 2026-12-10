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
use app\admin\service\Cms\FramentService;
use app\admin\model\Cms\Frament as FramentModel;
use app\admin\controller\Admin;
use think\exception\ValidateException;

class Frament extends Admin {


	/*碎片管理*/
	function index(){
		if (!$this->request->isPost()){
			return view('cms/frament/index');
		}else{
			$limit  = $this->request->post('limit', 0, 'intval');
			$offset = $this->request->post('offset', 0, 'intval');
			$page   = (int)$this->request->post('page', 0);
			if($page <= 0) $page = $limit > 0 ? floor($offset / $limit) + 1 : 1;

			$where['title'] = $this->request->param('title', '', 'serach_in');
			$orderby = 'frament_id desc';
			$field = 'frament_id,title,content';
			
			$res = FramentService::indexList(formatWhere($where),$field,$orderby,$limit,$page);
			return json([
				'status' => 200,
				'msg'    => 'ok',
				'data'   => ['data'=>$res['rows'],'total'=>$res['total'],'page'=>$page,'limit'=>$limit],
			]);
		}
	}

	/*添加*/
	function add(){
		if (!$this->request->isPost()){
			return view('cms/frament/add');
		}else{
			$data = $this->request->post();
			try{
				FramentService::add($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'添加成功']);
		}
	}

	/*编辑信息（弹窗）*/
	function getUpdateInfo(){
		$frament_id = $this->request->post('frament_id', 0, 'intval');
		if(empty($frament_id)) return json(['status'=>400,'msg'=>'参数错误']);
		$info = FramentModel::find($frament_id);
		if(empty($info)) return json(['status'=>404,'msg'=>'数据不存在']);
		return json(['status'=>200,'msg'=>'ok','data'=>$info->toArray()]);
	}

	/*修改*/
	function update(){
		if (!$this->request->isPost()){
			$frament_id = $this->request->get('frament_id','','intval');
			if(!$frament_id) $this->error('参数错误');
			$this->view->assign('info',checkData(FramentModel::find($frament_id)));
			return view('cms/frament/update');
		}else{
			$data = $this->request->post();
			try{
				FramentService::update($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'修改成功']);
		}
	}

	/*删除*/
	function delete(){
		$idx =  $this->request->post('frament_id', '', 'serach_in');
		if(!$idx) return json(['status'=>400,'msg'=>'参数错误']);
		FramentModel::destroy(['frament_id'=>explode(',',(string)$idx)]);
		return json(['status'=>200,'msg'=>'操作成功']);
	}



}
