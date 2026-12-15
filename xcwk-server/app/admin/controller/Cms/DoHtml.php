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
use app\admin\service\Cms\HtmlService;
use app\admin\controller\Admin;

class DoHtml extends Admin {


	public function index(){
		$this->view->assign('tpList',CatagoryService::tplList(config('xhadmin.default_themes')));
		return view('cms/do_html/info');
	}
	
	//生成首页
	//D-012（决策台账）：站点根归 H5——public/index.html 由 ZWXC-Star 一套产物（1280 断点自适应 PC/移动）产出，
	//                  CMS 内容只走独立内容路径（栏目 filepath 下的 list.html 与详情 <content_id>.html，如 /news/）。
	//                  因此首页不再写站点根 public/index.html（否则会覆盖 H5 入口），本方法保留为后台按钮的显式提示入口，
	//                  不落盘、不渲染模板。需要静态页请改走「生成列表页 / 生成详情页」。
	public function doIndex(){
		if ($this->request->isPost()){
			return json([
				'status' => '00',
				'msg'    => '站点根由 H5 承载，CMS 首页不生成静态页；如需静态内容请生成栏目列表页或内容详情页',
			]);
		}
	} 
	
	//生成列表页
	public function doList(){
		config(['url_type' => 2], 'xhadmin');
		$classId = input('param.classId','','intval');
		if (!$this->request->isPost()){
			$this->view->assign('classId',$classId);
			return view('cms/do_html/listprocess');
		}else{
			if(!$classId){
				$page = input('param.page','','intval');
				$page = $page > 0 ? $page : 1;
				$where['list_tpl'] = ['<>',''];
				$info = db("Catagory")->limit($page-1,1)->where('list_tpl','<>','')->order('sortid asc')->select()->toArray();
				$info = current($info);
				$count = db("catagory")->where($where)->count();
				if($info && $count > 0){				
					try{	
						$this->generateList($info);
						$dt['percent'] = ceil($page/$count*100);
						$dt['filename'] = $info['filepath'].'/'.$info['filename'];
						return json(['error'=>'00','data'=>$dt]);
					}catch(\Exception $e){
						exit($this->error($e->getMessage()));
					}	
				}else{
					return json(['error'=>'10']);
				}	
			}else{				
				$info = db("catagory")->where('class_id',$classId)->find();
				$count = 1;
				$page = 1;
				if($info){				
					try{	
						$this->generateList($info);
						$dt['percent'] = ceil($page/$count*100);
						$dt['filename'] = $info['filepath'].'/'.$info['filename'];
						return json(['error'=>'00','data'=>$dt]);
					}catch(\Exception $e){
						exit($this->error($e->getMessage()));
					}	
				}			
			}	
		}
	}
	
	//生成栏目列表页
	//渲染/路径/写文件统一由 HtmlService 负责；手动重建忽略自动生成的分页阈值，
	//成功写 gen_status=1，失败写 gen_error 并把错误抛给前端进度条。
	private function generateList($info){
		$classId = (int) $info['class_id'];
		$res = HtmlService::buildClassList($classId, true);
		if (!empty($res['skip'])) {
			return;
		}
		if (!$res['ok']) {
			HtmlService::markFailed($classId, $res['msg']);
			throw new \Exception($res['msg']);
		}
		HtmlService::markGenerated($classId);
	}
	
	//生成详情页
	public function doView(){
		config(['url_type' => 2], 'xhadmin');
		$classId = input('param.classId','','intval');
		$startId = input('param.startId','','intval');
		$endId = input('param.endId','','intval');
		$pagesize = input('param.pagesize','','intval');
		
		if (!$this->request->isPost()){
			$this->view->assign('classId',$classId);
			$this->view->assign('pagesize',$pagesize);
			$this->view->assign('startId',$startId);
			$this->view->assign('endId',$endId);
			return view('cms/do_html/viewprocess');
		}else{
			try{
				$page = input('param.page',1,'intval');
				$classId && $where['a.class_id'] = $classId;
				$startId && $where['a.content_id'] = ['>=',$startId];
				$endId && $where['a.content_id'] = ['<=',$endId];
				$where['b.type'] = 2;
				$start=($page-1) * $pagesize;
				$contentList = db('content')->alias('a')->join('catagory b','a.class_id=b.class_id')->where(formatWhere($where))->field('a.*,b.class_name,b.type,b.list_tpl,b.detail_tpl,b.jumpurl,b.module_id,b.filepath')->limit($start,$pagesize)->order('content_id asc')->select()->toArray();
				$count = db('content')->alias('a')->join('catagory b','a.class_id=b.class_id')->where(formatWhere($where))->limit($start,$pagesize)->order('content_id asc')->count();
				
				$per = $pagesize > 0 ? ceil($count/$pagesize) : 0;
				if($contentList){
					foreach($contentList as $key=>$val){
						//详情页渲染/路径/写文件统一由 HtmlService 负责；未上架内容会移除旧详情文件
						$res = HtmlService::buildContentDetail((int) $val['content_id']);
						if (empty($res['skip']) && !$res['ok']) {
							throw new \Exception($res['msg']);
						}
						$filepath = app()->getRootPath().'public/'.trim((string) $val['filepath'],'/').'/'.$val['content_id'].'.html';
					}
					$dt['filename'] = $filepath;
					$dt['percent'] = $per > 0 ? ceil($page/$per*100) : 0;
					return json(['error'=>'00','data'=>$dt]);
				}else{
					return json(['error'=>'10']);
				}
			}catch(\Exception $e){
				throw new \Exception($e->getMessage());
			}
		}
	}

}