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
use app\admin\service\Cms\SiteService;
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
						$this->getListContent($info);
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
						$this->getListContent($info);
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
	
	//获取列表页内容
	private function getListContent($info){
		config(['url_type' => 2], 'xhadmin');
		try{
			$class_id = $info['class_id'];
			$position = SiteService::getPosition($class_id);
			$topCategoryInfo = SiteService::getTopBigInfo($class_id); //最上级栏目信息
			$this->view->assign('media',SiteService::getMedia($info['class_name'],$info['keyword'],$info['description'])); 
			$this->view->assign('info',$info);
			$this->view->assign('class_name',$info['class_name']); 
			$this->view->assign('classid',$info['class_id']);	
			$this->view->assign('pname',$topCategoryInfo['class_name']);
			$this->view->assign('pid',$topCategoryInfo['class_id']);
			$this->view->assign('position', $position);
			$this->view->assign('positions', $position);	//推荐位全部（详情页侧栏用）
			$this->view->assign('promo', !empty($position) ? $position[0] : []);	//列表页只放第一档推荐位，避免把正文列表挤出首屏
			$this->view->assign('copyright_id', (int) SiteService::configValue('copyright_frament_id', 0));	//页脚版权碎片
			$this->view->assign('sub_data', db('catagory')->where(['pid'=>$topCategoryInfo['class_id']])->count()); //判断是否有子分类
			$this->view->assign('p',1);
			if($info['type'] == 1){
				$this->view->assign('info',checkData(db('content')->where(['class_id'=>$class_id])->find(),false));
			}
			$filepath = $this->siteRoot().trim((string) $info['filepath'],'/').'/'.$info['filename'];
			//D-012：站点根 index.html 属 H5 产物。栏目若把输出定位到根 index.html（filepath 为空 + filename=index.html），
			//       生成会覆盖 H5 入口，这里直接拒绝；请把该栏目的目录（filepath）配到独立内容路径（如 news）后重新生成。
			if(trim((string) $info['filepath'],'/') === '' && strtolower(trim((string) $info['filename'])) === 'index.html'){
				throw new \Exception('栏目「'.$info['class_name'].'」输出路径指向站点根 index.html，该文件归 H5 所有，请把栏目目录（filepath）改为独立内容路径后重新生成');
			}
			$this->filePutContents($filepath,$info['list_tpl']);
			//判断是否列表
			if($info['type'] == 2){
				$idx = SiteService::getSubClassId($info['class_id']);
				$contentWhere['class_id'] = explode(',',$idx);
				$contentWhere['status'] = 1;
				$contentCount = db('content')->where($contentWhere)->count();
				if($contentCount > 0){
					$pagesize = $this->getListPageSize($info);
					!$pagesize && $pagesize = 10;
					$totalpage = ceil($contentCount/$pagesize);
					if($totalpage > 1){
						for ($i=2; $i <=$totalpage; $i++){
							$this->view->assign('p',$i);
							$filepath = $this->siteRoot().trim((string) $info['filepath'],'/').'/'.$i.'/'.$info['filename'];
							$this->filePutContents($filepath,$info['list_tpl']);
						}
					}
				}	
			}
			$position = '';
		}catch(\Exception $e){
			throw new \Exception($e->getMessage());
		}	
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
						if($val['type'] == 2 && !empty($val['list_tpl']) || !empty($val['detail_tpl']) && !empty($val['jumpurl'])){
							$topCategoryInfo = SiteService::getTopBigInfo($val['class_id']); //最上级栏目信息
							//获取拓展模块的内容信息
							if($val['module_id']){
								$extendInfo = db('catagory')->where('module_id',$val['module_id'])->find();
								$extInfo = db($extendInfo['table_name'])->where('content_id',$val['content_id'])->find();
								if($extInfo){
									unset($extInfo['data_id'],$extInfo['content_id']);
									$val = array_merge($val , $extInfo);
								}
							}
							$this->view->assign('media',SiteService::getMedia($val['title'],$val['keyword'],$val['description'])); //关键词描述等信息
							$this->view->assign('classInfo',$val);  //当前栏目信息
							$this->view->assign('class_name',$val['class_name']);  //当前栏目名称
							$this->view->assign('classid',$val['class_id']);	//当前栏目ID
							$this->view->assign('pname',$topCategoryInfo['class_name']);  //最上级栏目名称
							$this->view->assign('pid',$topCategoryInfo['class_id']);	//最上级栏目ID
							$this->view->assign('position',$this->getPos($val['class_id'])); //面包屑信息
							// 推荐位（与面包屑 position 区分命名）：详情页要排除当前这篇，否则侧栏会推荐正在读的文章
							$positions = SiteService::getPosition($val['class_id']);
							foreach ($positions as $gk => $gp) {
								$kept = [];
								foreach ($gp['data'] as $row) {
									if ((int) $row['content_id'] !== (int) $val['content_id']) {
										$kept[] = $row;
									}
								}
								$positions[$gk]['data'] = $kept;
								if (empty($kept)) {
									unset($positions[$gk]);
								}
							}
							$this->view->assign('positions', array_values($positions));
							$this->view->assign('copyright_id', (int) SiteService::configValue('copyright_frament_id', 0)); //页脚版权碎片
							$this->view->assign('info',$val);
							$this->view->assign('shownext', SiteService::shownext($val['content_id'],$val['class_id']));
							$this->view->assign('sub_data', db('catagory')->where(['pid'=>$topCategoryInfo['class_id']])->count()); //判断是否有子分类
							$filepath = $this->siteRoot().trim((string) $val['filepath'],'/').'/'.$val['content_id'].'.html';
							$this->filePutContents($filepath,$val['detail_tpl']);
						}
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
	
	//没有解决面包重复问题 有待改进
	private function getPos($classId){
		$info = db('catagory')->where('class_id',$classId)->find();
		$parentInfo = db('catagory')->where('class_id',$info['pid'])->find();
		$topBigInfo = db('catagory')->where('class_id',$parentInfo['pid'])->find();
		$pos = '当前位置：<a href="'.url('@index').'">首页</a>&nbsp;&gt;&gt;&nbsp;';
		if($topBigInfo){
			$pos .= '<a href="'.U($topBigInfo['class_id']).'">'.$topBigInfo['class_name'].'</a>&nbsp;&gt;&gt;&nbsp;<a href="'.U($parentInfo['class_id']).'">'.$parentInfo['class_name'].'</a>&nbsp;&gt;&gt;&nbsp;<a href="'.U($info['class_id']).'">'.$info['class_name'].'</a>';
		}else{
			if($parentInfo){
				$pos .= '<a href="'.U($parentInfo['class_id']).'">'.$parentInfo['class_name'].'</a>'.'&nbsp;&gt;&gt;&nbsp;<a href="'.U($info['class_id']).'">'.$info['class_name'].'</a>';
			}else{
				$pos .= '<a href="'.U($info['class_id']).'">'.$info['class_name'].'</a>';
			}
		}
		
		return $pos;
	}
	
	//静态页站根：统一落在 public/ 下
	//本地 `php -S -t public` 时进程工作目录是项目根，若直接写 './' 会落到 api/ 根导致页面访问不到；
	//生产（Apache/Nginx）下也是 public 为站点根，因此统一用绝对根，两种环境行为一致
	//D-012：public/ 下的根 index.html 归 H5（ZWXC-Star web 产物），CMS 只往各内容目录（栏目 filepath）里写，
	//       不改写站根文件。
	private function siteRoot(){
		$root = app()->getRootPath().'public/';
		if(!is_dir($root)){
			@mkdir($root,0777,true);
		}
		return $root;
	}

	//写入
	private function filePutContents($filepath,$tpl){
		$default_themes = config('xhadmin.default_themes') ? config('xhadmin.default_themes') : 'index';
		$tplDir = app()->getRootPath().'app/index/view/'.$default_themes.'/';
		// 前台主题目录尚未建设时给出明确提示，避免抛出未捕获异常导致白屏
		if(!is_dir($tplDir)){
			throw new \Exception('未找到主题模板目录 app/index/view/'.$default_themes.'，CMS 前台模板尚未建设，请先配置主题模板后再生成静态页');
		}
		if(!is_file($tplDir.$tpl.'.html')){
			throw new \Exception('未找到模板文件 app/index/view/'.$default_themes.'/'.$tpl.'.html');
		}

		ob_start();
		$content = $this->view->fetch('index@'.$default_themes.'/'.$tpl);

		echo $content;
		$_cache=ob_get_contents();
		ob_end_clean();
		
		if($_cache){
			$File = new \think\template\driver\File();
			$File->write($filepath, $_cache);	
		}
	}
	
	//获取列表页面的分页参数
	private function getListPageSize($info){
		$default_themes = config('xhadmin.default_themes') ? config('xhadmin.default_themes') : 'index';
		$tpl = $info['list_tpl'];
		$content = file_get_contents(app()->getRootPath().'app/index/view/'.$default_themes.'/'.$tpl.'.html');
		if($content){
			preg_match_all('/\{list(.*)num=[\'\"](\d+)[\'\"](.*)\}/',$content,$res);
			return $res[2][0];
		}
	}

}