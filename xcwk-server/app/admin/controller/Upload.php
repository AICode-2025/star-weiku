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
use think\facade\Db;
use think\facade\Log;
use think\facade\Validate;
use think\facade\Filesystem;
use think\exception\ValidateException;

class Upload extends Admin{
	
	
	//上传文件检测hash唯一 不存在文件则上传 并且记录文件信息 存在文件信息 则先检测文件物理路径存在否 不存在也上传 否则返回文件路径
	//返回 ['url'=>文件路径,'exists'=>是否哈希命中的已有文件]
	private function storeFile($filekey){
		$file = $this->request->file($filekey);
		if(!$file){
			throw new ValidateException('请选择要上传的文件');
		}
		$upload_config_id = $this->request->get('upload_config_id','','intval'); //上传配置id
		$file_cat_id = (int) $this->request->param('file_cat_id',0); //文件库分组id
		
		$file_type = upload_replace(config('xhadmin.file_type')); //上传黑名单过滤
		if(!Validate::fileExt($file,$file_type) || !Validate::fileSize($file,config('xhadmin.file_size') * 1024 * 1024)){
			throw new ValidateException('上传验证失败');
		}
		//检测图片路径已存在  true 检测 读取已有的图片路径 false不检测 每次都重新上传新的
		$upload_hash_status = !is_null(config('my.upload_hash_status')) ? config('my.upload_hash_status') : true;
		$fileinfo = $upload_hash_status ? db("file")->where('app_id',AppContext::id())->where('hash',$file->hash('md5'))->find() : false;
		if($upload_hash_status && $fileinfo && $this->checkFileExists($fileinfo['filepath'])){
			return ['url'=>$fileinfo['filepath'],'exists'=>true];
		}
		return ['url'=>$this->up($file,$upload_config_id,$file_cat_id),'exists'=>false];
	}
	
	/**
	 * 普通图片上传（后台文件库 / 表单 <Upload> 组件）
	 * 返回契约：{status:200, filestatus:bool, data:string}
	 *   filestatus=true  哈希命中已有文件，data=已有路径（前端提示“文件已经存在”）
	 *   filestatus=false 新上传，data=新路径
	 */
	public function upload()
	{
		$ret = $this->storeFile('file');
		if(empty($ret['url'])){
			return json(['status'=>0,'msg'=>'上传失败']);
		}
		return json(['status'=>200,'filestatus'=>(bool) $ret['exists'],'data'=>$ret['url']]);
	}
	
	protected function up($file,$upload_config_id=0,$file_cat_id=0){
		try{
			if(\utils\oss\OssService::enabled()){
				$url = \utils\oss\OssService::OssUpload(['tmp_name'=>$file->getPathname(),'extension'=>$file->extension()]);
			}else{
				$info = Filesystem::disk('public')->putFile(\utils\oss\OssService::setFilepath(),$file,'uniqid');
				$url = \utils\oss\OssService::getAdminFileName(basename($info));
			}
		}catch(\Exception $e){
			abort(config('my.error_log_code'),$e->getMessage());
		}
		
		$upload_hash_status = !is_null(config('my.upload_hash_status')) ? config('my.upload_hash_status') : true; 
		if($upload_hash_status){
			$row = ['app_id'=>AppContext::id(),'filepath'=>$url,'hash'=>$file->hash('md5'),'create_time'=>time()];
			// filename / file_cat_id 需先执行 database/patch_file_fields.sql；缺列时跳过，避免 SQL 报错
			if($this->fileColumnReady('filename')){
				$row['filename'] = (string) $file->getOriginalName();
			}
			if($this->fileColumnReady('file_cat_id')){
				$row['file_cat_id'] = (int) $file_cat_id;
			}
			db('file')->insert($row);
		}
		
		return $url;
	}
	
	
	//普通图片上传
	public function uploadImages()
	{
		$ret = $this->storeFile('file');
		if(!empty($ret['url'])){
			return json(['code'=>1,'data'=>$ret['url']]);
		}else{
			return json(['code'=>0,'msg'=>'上传失败']);
		}
	}
	
	
	//xheditor编辑器上传
	public function editorUpload() {
		$ret = $this->storeFile('filedata');
		$url = $ret['url'];
		if($url){
			echo '{err: "", msg: {url: "!'.$url.'", localname: "", id: "1"}}';
		}
	}
	
	
	//百度编辑器上传
	public function uploadUeditor(){
		ob_end_clean();
		$ueditor_config = json_decode(preg_replace("/\/\*[\s\S]+?\*\//", "", file_get_contents("static/js/ueditor/php/config.json")), true);
        $action = $_GET['action'];
        switch ($action) {
            case 'config':
                $result = json_encode($ueditor_config);
                break;
            /* 上传图片 */
            case 'uploadimage':
                /* 上传涂鸦 */
            case 'uploadscrawl':
                /* 上传视频 */
            case 'uploadvideo':
                /* 上传文件 */
            case 'uploadfile':
				$ret = $this->storeFile('upfile');
				$url = $ret['url'];
				$result = json_encode(array(
					'url' => $url,
					'title' => htmlspecialchars($_POST['pictitle'], ENT_QUOTES),
					'original' => basename($url),
					'state' => 'SUCCESS'
				));
                break;
            default:
                $result = json_encode(array(
                    'state' => '请求地址出错'
                ));
                break;
        }
        /* 输出结果 */
        if (isset($_GET["callback"])) {
            if (preg_match("/^[\w_]+$/", $_GET["callback"])) {
                echo htmlspecialchars($_GET["callback"]) . '(' . $result . ')';
            } else {
                echo json_encode(array(
                    'state' => 'callback参数不合法'
                ));
            }
        } else {
            echo $result;
        }
	}
	
	/**
	 * 云直传 / 外部路径落库（后台文件库）
	 * 与 API 上传保持一致的 hash 去重：本地文件按内容 md5，远程路径退化为路径 md5
	 */
	public function createFile()
	{
		$filepath = (string) $this->request->param('filepath','');
		if($filepath === ''){
			throw new ValidateException('缺少 filepath');
		}
		$file_cat_id = (int) $this->request->param('file_cat_id',0);
		$appId = AppContext::id();

		// 同一路径已存在则复用，避免重复落库
		$exist = Db::name('file')->where('app_id',$appId)->where('filepath',$filepath)->find();
		if($exist){
			$this->fillFileCat((int) $exist['file_id'],$file_cat_id);
			return json(['status'=>200,'msg'=>'文件已存在','data'=>['file_id'=>(int) $exist['file_id']]]);
		}

		$hash = $this->contentHash($filepath);
		$upload_hash_status = !is_null(config('my.upload_hash_status')) ? config('my.upload_hash_status') : true;
		$same = $upload_hash_status ? Db::name('file')->where('app_id',$appId)->where('hash',$hash)->find() : false;
		if($same && $this->checkFileExists($same['filepath'])){
			$this->fillFileCat((int) $same['file_id'],$file_cat_id);
			return json(['status'=>200,'msg'=>'文件已存在','data'=>['file_id'=>(int) $same['file_id']]]);
		}

		$row = [
			'app_id'      => $appId,
			'filepath'    => $filepath,
			'hash'        => $hash,
			'create_time' => time(),
		];
		// filename / file_cat_id 需先执行 database/patch_file_fields.sql；缺列时跳过
		if($this->fileColumnReady('filename')){
			$row['filename'] = $this->detectFilename($filepath);
		}
		if($this->fileColumnReady('file_cat_id')){
			$row['file_cat_id'] = $file_cat_id;
		}
		$id = Db::name('file')->insertGetId($row);

		return json(['status'=>200,'msg'=>'上传成功','data'=>['file_id'=>(int) $id]]);
	}

	/**
	 * 删除文件记录（后台文件库）
	 * 仅删除当前应用的数据库记录，不删除物理文件：同一 filepath 可能被其它应用/记录引用，
	 * 物理删除需要人工确认无引用后再处理。
	 */
	public function delFile()
	{
		$filepaths = $this->request->param('filepath/a', []);
		$filepaths = array_values(array_filter(array_map('strval',$filepaths),function($v){
			return $v !== '';
		}));
		if(!$filepaths){
			throw new ValidateException('请选择要删除的文件');
		}

		$affected = Db::name('file')->where('app_id',AppContext::id())->whereIn('filepath',$filepaths)->delete();

		return json(['status'=>200,'msg'=>'删除成功','data'=>['affected'=>$affected]]);
	}

	/** cd_file 是否有某列（未执行 database/patch_file_fields.sql 的库没有 filename / file_cat_id） */
	private function fileColumnReady(string $column): bool
	{
		static $columns = null;
		if($columns === null){
			$columns = Db::name('file')->getTableFields();
		}

		return in_array($column,$columns,true);
	}

	/** 内容 hash：本地文件算 md5，远程/不存在退化为路径 md5 */
	private function contentHash(string $filepath): string
	{
		if($filepath !== '' && strpos($filepath,'://') === false){
			$local = '.'.$filepath;
			if(is_file($local)){
				return md5_file($local);
			}
		}

		return md5($filepath);
	}

	/** 从路径提取文件名 */
	private function detectFilename(string $filepath): string
	{
		$path = strpos($filepath,'://') !== false ? (string) parse_url($filepath,PHP_URL_PATH) : $filepath;
		$name = basename($path);

		return $name !== '' ? $name : basename($filepath);
	}

	/** 补全已有记录的分组（仅当原分组为 0 时，避免误移其它分组） */
	private function fillFileCat(int $fileId,int $fileCatId): void
	{
		if($fileId <= 0 || $fileCatId <= 0 || !$this->fileColumnReady('file_cat_id')){
			return;
		}

		Db::name('file')->where('file_id',$fileId)->where('file_cat_id',0)->update(['file_cat_id'=>$fileCatId]);
	}
	
	//检测文件是否存在
	public function checkFileExists($filepath){
		if(strpos($filepath, '://')){
			$res = file_get_contents($filepath) ? true: false;
		}else{
			$res = file_exists('.'.$filepath) ? true: false;
		}
		return $res;
	}
	
}