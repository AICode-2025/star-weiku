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
use app\admin\service\Cms\ContentService;
use app\admin\model\Cms\Content as ContentModel;
use app\admin\model\Cms\Catagory;
use app\admin\controller\Admin;
use think\exception\ValidateException;

class Content extends Admin {


	/*内容管理*/
	function index(){
		if (!$this->request->isPost()){
			return view('cms/content/index');
		}else{
			$limit  = $this->request->post('limit', 0, 'intval');
			$offset = $this->request->post('offset', 0, 'intval');
			$page   = (int)$this->request->post('page', 0);
			if($page <= 0) $page = $limit > 0 ? floor($offset / $limit) + 1 : 1;

			$where['a.title'] = ['like',$this->request->param('title', '', 'strip_tags,trim')];
			$where['a.class_id'] = $this->request->param('class_id', '', 'strip_tags,trim');
			$where['a.status'] = $this->request->param('status', '', 'strip_tags,trim');

			// 时间筛选：空值不加条件；支持时间戳与日期字符串（结束日期补到当天 23:59:59）
			$startTime = $this->parseTimeRange($this->request->param('startTime', '', 'strip_tags'), false);
			$endTime   = $this->parseTimeRange($this->request->param('endTime', '', 'strip_tags'), true);
			if($startTime > 0 && $endTime > 0){
				$where['a.create_time'] = ['between',[$startTime,$endTime]];
			}elseif($startTime > 0){
				$where['a.create_time'] = ['>=',$startTime];
			}elseif($endTime > 0){
				$where['a.create_time'] = ['<=',$endTime];
			}

			$field = 'a.*,b.class_name,b.gen_time as class_gen_time,b.gen_status as class_gen_status';
			$orderby='sortid desc,content_id desc';
			$res = ContentService::indexList(formatWhere($where),$field,$orderby,$limit,$page);
			$list = $res['rows'];
			foreach($list as $key=>$val){
				$list[$key]['catagory'] = ['class_name'=>$val['class_name']];
				$changedAt = !empty($val['update_time']) ? (int)$val['update_time'] : (int)$val['create_time'];
				$generated = (int)$val['class_gen_status'] === 1 && (int)$val['class_gen_time'] > 0 && $changedAt <= (int)$val['class_gen_time'];
				$list[$key]['publish_status'] = $generated ? 1 : 0;
				$list[$key]['publish_status_text'] = $generated ? '已生成' : '内容待生成';
			}

			return json([
				'status' => 200,
				'msg'    => 'ok',
				'data'   => ['data'=>$list,'total'=>$res['total'],'page'=>$page,'limit'=>$limit],
				'sql_field_data' => [
					'class_ids' => $this->catagoryTree(),
					'positions' => db('position')->field('`position_id` as val,`title` as `key`')->order('sortid asc,position_id asc')->select()->toArray(),
				],
			]);
		}
	}

	/*时间筛选参数解析：空串/非法值返回 0（不加条件），数字按时间戳，其余按日期字符串*/
	private function parseTimeRange($value, $isEnd = false){
		$value = trim((string)$value);
		if($value === '') return 0;
		if(is_numeric($value)) return (int)$value > 0 ? (int)$value : 0;
		$ts = strtotime($value);
		if($ts === false || $ts <= 0) return 0;
		if($isEnd && !preg_match('/\d{1,2}:\d{2}/', $value)) $ts += 86399;
		return $ts;
	}

	/*栏目树（视图左侧树/下拉使用 val/key/children 结构）*/
	private function catagoryTree($pid=0){
		$list = db('catagory')->where('pid',$pid)->field('class_id,class_name')->order('sortid asc,class_id asc')->select()->toArray();
		$tree = [];
		foreach($list as $row){
			$node = ['val'=>$row['class_id'],'key'=>$row['class_name']];
			$children = $this->catagoryTree($row['class_id']);
			if($children) $node['children'] = $children;
			$tree[] = $node;
		}
		return $tree;
	}

	/*修改排序*/
	function updateExt(){
		$postField = 'content_id,status,sortid';
		$data = $this->request->only(explode(',',$postField),'post',null);
		if(!$data['content_id']) $this->error('参数错误');
		ContentModel::update($data);
		ContentService::markPending($data['content_id']);
		return json(['status'=>200,'msg'=>'操作成功']);
	}

	/*添加*/
	function add(){
		if (!$this->request->isPost()){
			return view('cms/content/info');
		}else{
			$data = $this->request->post();
			$this->normalizeContent($data);
			try{
				ContentService::add($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'添加成功']);
		}
	}

	/*修改*/
	function update(){
		if (!$this->request->isPost()){
			$content_id = $this->request->get('content_id','','intval');
			if(!$content_id) $this->error('参数错误');
			$this->view->assign('info',checkData(ContentModel::find($content_id)->toArray()));
			return view('cms/content/info');
		}else{
			$data = $this->request->post();
			$this->normalizeContent($data);
			try{
				ContentService::update($data);
			}catch(ValidateException $e){
				return json(['status'=>400,'msg'=>$e->getMessage()]);
			}
			return json(['status'=>200,'msg'=>'修改成功']);
		}
	}

	/*编辑信息（弹窗）*/
	function getInfo(){
		$content_id = $this->request->post('content_id', 0, 'intval');
		if(empty($content_id)) return json(['status'=>400,'msg'=>'参数错误']);
		$info = ContentModel::find($content_id);
		if(empty($info)) return json(['status'=>404,'msg'=>'数据不存在']);
		$data = $info->toArray();
		$data['position'] = empty($data['position']) ? [] : explode(',', ltrim($data['position'], ','));
		$data['create_time'] = empty($data['create_time']) ? '' : date('Y-m-d H:i:s', $data['create_time']);
		return json(['status'=>200,'msg'=>'ok','data'=>$data,'extendData'=>[],'extendList'=>[]]);
	}

	/*删除*/
	function delete(){
		$idx =  $this->request->post('content_id', '', 'serach_in');
		if(!$idx) return json(['status'=>400,'msg'=>'参数错误']);
		ContentService::delete(['content_id'=>explode(',',(string)$idx)]);
		return json(['status'=>200,'msg'=>'操作成功']);
	}
	
	//删除推荐位
	public function delPosition(){
		$content_id = $this->request->post('content_id','','intval');
		$position_id = $this->request->post('position_id','','intval');
		if(empty($content_id) || empty($position_id)) $this->error('参数错误');
		ContentService::delPosition($content_id,$position_id);
		return json(['status'=>200,'msg'=>'操作成功']);
	}
	
	
	//文章移动到其他栏目
	public function move(){
		$content_ids = $this->request->post('content_ids','','strval');
		$class_id = $this->request->post('class_id','','intval');
		if(empty($content_ids) || empty($class_id)) $this->error('参数错误');
		$data['class_id'] = $class_id;
		$res = ContentModel::where(['content_id'=>explode(',',$content_ids)])->update($data);
		return json(['status'=>200,'msg'=>'操作成功']);
	}
	
	
	//设置推荐位 / 移动到栏目（视图提交 content_id[] / action_type / class_id）
	public function setPosition(){
		$content_id = $this->request->post('content_id', []);
		$action_type = (string)$this->request->post('action_type', '');
		if(empty($content_id) || $action_type === '') return json(['status'=>400,'msg'=>'参数错误']);

		$ids = is_array($content_id) ? $content_id : explode(',', (string)$content_id);
		$ids = array_values(array_filter(array_map('intval', $ids)));
		if(empty($ids)) return json(['status'=>400,'msg'=>'参数错误']);

		if($action_type === '100'){
			$class_id = $this->request->post('class_id', 0, 'intval');
			if(empty($class_id)) return json(['status'=>400,'msg'=>'请选择目标栏目']);
			ContentModel::where('content_id','in',$ids)->update(['class_id'=>$class_id]);
		}else{
			$position_id = (int)$action_type;
			if(empty($position_id)) return json(['status'=>400,'msg'=>'参数错误']);
			foreach($ids as $id){
				ContentService::setPosition($id,$position_id);
			}
		}
		return json(['status'=>200,'msg'=>'操作成功']);
	}

	/*数组字段转逗号串，避免写入 Array*/
	private function normalizeContent(&$data){
		foreach(['position','keyword'] as $field){
			if(isset($data[$field]) && is_array($data[$field])){
				$data[$field] = implode(',', $data[$field]);
			}
		}
	}
	
	/*获取拓展字段信息*/
	function getExtends(){
		$class_id =  $this->request->post('class_id','','intval');
		$content_id = $this->request->post('content_id','','intval');
		$classInfo = Catagory::find($class_id);
		if(!$classInfo['module_id']) return json(['status'=>'01','upload_config_id'=>$classInfo['upload_config_id']]);
		//获取拓展表的内容信息
		if($content_id){
			$extInfo = db("extend")->where('extend_id',$classInfo['module_id'])->find();
			$extContentInfo = checkData(db($extInfo['table_name'])->where('content_id',$content_id)->find(),false);
		}
		$htmlstr = '';
		$fieldList = db('field')->where(['extend_id'=>$classInfo['module_id'],'status'=>1])->select();
		if($fieldList){
			foreach($fieldList as $key=>$val){
				if($val['type'] == 17){
					$areaVal = explode('|',$val['field']);
					$val['province'] = $extContentInfo[$areaVal[0]];
					$val['city'] = $extContentInfo[$areaVal[1]];
					$val['district'] = $extContentInfo[$areaVal[2]];
				}else{
					$val['value'] = $extContentInfo[$val['field']];
				}

				if($content_id){
					$val['content_id'] = $content_id;
				}	
				$htmlstr .= \app\admin\service\Cms\ContentService::getFieldData($val);
			}
			$htmlstr = str_replace('col-sm-2','col-sm-1',$htmlstr);
			return json(['status'=>'00','fieldList'=>$fieldList,'data'=>$htmlstr,'upload_config_id'=>$classInfo['upload_config_id']]);
		}else{
			return json(['status'=>'01','upload_config_id'=>$classInfo['upload_config_id']]);
		}
	}
	
	function getThumbPic(){
		$detail = $this->request->post('detail','','strval');
		preg_match_all('/<[img|IMG].*?src=[\'|\"](.*?(?:[\.gif|\.jpg|\.png]))[\'|\"].*?[\/]?>/',$detail,$allImg);
		return json(['status'=>'00','imgurl'=>$allImg[1][0]]);
	}

}
