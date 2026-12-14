<?php
// +----------------------------------------------------------------------
// | 应用公共文件
// +----------------------------------------------------------------------
// | Copyright (c) 2006-2016 http://thinkphp.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: 
// +----------------------------------------------------------------------


use think\facade\Db; 
use think\facade\Log; 

error_reporting(0);

function deldir($dir) {
//先删除目录下的文件：
   $dh=opendir($dir);
   while ($file=readdir($dh)) {
	  if($file!="." && $file!="..") {
		 $fullpath=$dir."/".$file;
		 if(!is_dir($fullpath)) {
			unlink($fullpath);
		 } else {
			deldir($fullpath);
		 }
	  }
   }
 
   closedir($dh);
   //删除当前文件夹：
   if(rmdir($dir)) {
	  return true;
   } else {
	  return false;
   }
}


/**
 * 数据签名认证
 * @param  array  $data 被认证的数据
 * @return string       签名
 */
function data_auth_sign($data) {
    //数据类型检测
    if(!is_array($data)){
        $data = (array)$data;
    }
    ksort($data); //排序
    $code = http_build_query($data); //url编码并生成query字符串
    $sign = sha1($code); //生成签名
    return $sign;
}


//通过键值返回键名
function getKeyByVal($array,$data){
	foreach($array as $key=>$val){
		if($val == $data){
			$data = $key;
		}
	}
	return $data;
}


/*格式化列表*/
function formartList($fieldConfig,$list)
{
	$cat = new \org\Category($fieldConfig);
	$ret=$cat->getTree($list);
	return $ret;
}


function htmlOutList($list,$err_status=false){
	$res = [];	// 先初始化：空结果集时 foreach 不执行，直接 return 未定义变量在 PHP8 下是 Warning，TP6 会转成异常
	foreach($list as $key=>$row) {
		$res[$key] = checkData($row,$err_status);	
	}
	return $res;
}

//err_status  没有数据是否抛出异常 true 是 false 否
function checkData($data,$err_status=true){
	if(empty($data) && $err_status){
		abort(412,'没有数据');
	}
	
	if(is_object($data)){
		$data = $data->toArray();
	}
	
	foreach($data as $k=>$v){
		if($v && is_array($v)){
			$data[$k] = checkData($v);
		}else{
			$data[$k] = html_out($v);
		}
	}
	return $data;
	
}

//html代码输入（PHP8 兼容：去掉已移除的 get_magic_quotes_gpc，处理 null）
function html_in($str){
    if($str === null){ return ''; }
    $str = htmlspecialchars((string)$str);
    $str = strip_tags($str);
    return $str;
}


//html代码输出
function html_out($str){
	if(is_string($str)){
		if(function_exists('htmlspecialchars_decode')){
			$str=htmlspecialchars_decode($str);
		}else{
			$str=html_entity_decode($str);
		}
		$str = stripslashes($str);
	}
    return $str;
}

/**
 * 后台前端 base_url：返回当前应用路径（如 /admin）
 * 后台 Vue 页面用 axios.post(base_url + '/Sucai/index') 拉数据
 */
function getBaseUrl()
{
	$baseAppName = app('http')->getName();
	if (config('app.app_map')) {
		$map = config('app.app_map');
		$newapp = array_flip($map)[$baseAppName] ?? '';
		if ($newapp) {
			$baseAppName = $newapp;
		}
	}
	$basename = '/' . $baseAppName;
	if (config('app.domain_bind')) {
		$bind = config('app.domain_bind');
		$newapp = array_flip($bind)[$baseAppName] ?? '';
		if ($newapp) {
			$basename = '';
		}
	}
	return $basename;
}


//上传文件黑名单过滤
function upload_replace($str){
	$farr = ["/php|php3|php4|php5|phtml|pht|/is"];
	$str = preg_replace($farr,'',$str);
	return $str;
}

//查询方法过滤
function serach_in($str){
	$farr = ["/^select[\s]+|insert[\s]+|and[\s]+|or[\s]+|create[\s]+|update[\s]+|delete[\s]+|alter[\s]+|count[\s]+|\'|\/\*|\*|\.\.\/|\.\/|union|into|load_file|outfile/i"];
	$str = preg_replace($farr,'',html_in($str));
	return trim($str);
}


/**
 * 过滤掉空的数组
 * @access protected
 * @param  array        $data     数据
 * @return array
 */
function filterEmptyArray($data = []){
	foreach( $data as $k=>$v){   
		if( !$v && $v !== 0)   
			unset( $data[$k] );   
	}
	return $data;
}

//通过字段值获取字段配置的名称
function getFieldVal($val,$fieldConfig){
	if($fieldConfig){
		foreach(explode(',',$fieldConfig) as $k=>$v){
			$tempstr = explode('|',$v);
			foreach(explode(',',$val) as $m=>$n){
				if($tempstr[1] == $n){
					$fieldvals .= $tempstr[0].',';
				}
			}
			
		}
		return rtrim($fieldvals,',');
	}
}

/**
 * tp官方数组查询方法废弃，数组转化为现有支持的查询方法
 * @param array $data 原始查询条件
 * @return array
 */
function formatWhere($data){
	$where = [];
	foreach( $data as $k=>$v){
		if(is_array($v)){
			// 先判类型再转字符串：between/in 等以数组传值，直接 (string) 数组会触发
			// "Array to string conversion" warning，被 TP6 错误处理抛成 500
			$val = isset($v[1]) ? $v[1] : null;
			if((!is_array($val) && (string) $val <> null) || (is_array($val) && isset($val[0]) && (string) $val[0] <> null)){
				switch(strtolower($v[0])){			
					//模糊查询
					case 'like':
						$v[1] = '%'.$v[1].'%';
					break;
					
					//表达式查询
					case 'exp':
						$v[1] = Db::raw($v[1]);
					break;
				}
				$where[] = [$k,$v[0],$v[1]];
			}
		}else{
			if((string) $v != null){
				$where[] = [$k,'=',$v];
			}
		}
	}
	return $where;
}

//导出excel表头设置
function getTag($key3,$no=100){
	$data=[];
	$key = ord("A");//A--65
	$key2 = ord("@");//@--64	
	for($n=1;$n<=$no;$n++){
		if($key>ord("Z")){
			$key2 += 1;
			$key = ord("A");
			$data[$n] = chr($key2).chr($key);//超过26个字母时才会启用  
		}else{
			if($key2>=ord("A")){
				$data[$n] = chr($key2).chr($key);//超过26个字母时才会启用  
			}else{
				$data[$n] = chr($key);
			}
		}
		$key += 1;
	}
	return $data[$key3];
}


function getListUrl($newslist){
	if(!empty($newslist['jumpurl'])){
		$url =  $newslist['jumpurl'];
	}else{
		$url_type = config('xhadmin.url_type') ? config('xhadmin.url_type') : 1;
		if($url_type == 1){
			$url =  url('index/View/index',['content_id'=>$newslist['content_id']]);
		}else{
			$info = db('content')->alias('a')->join('catagory b','a.class_id=b.class_id')->where(['a.content_id'=>$newslist['content_id']])->field('a.content_id,b.filepath')->find();
			// 静态模式下链接必须是站根相对路径（/news/12.html），否则从 /news/list.html 出发会被解析成 /news/news/12.html
			$url = $info ? '/'.trim((string) $info['filepath'],'/').'/'.$info['content_id'].'.html' : '';
		}
		
	}
	return $url;
}

//返回图片缩略后 或水印后不覆盖情况下的图片路径
function getSpic($newslist){
	if($newslist){
		$targetimages = pathinfo($newslist['pic']);
		$newpath = $targetimages['dirname'].'/'.'s_'.$targetimages['basename'];
		return $newpath;
	}
}

function U($classid){
	$url_type = config('xhadmin.url_type') ? config('xhadmin.url_type') : 1;
	if($url_type == 1){
		$url = url('index/About/index',['class_id'=>$classid]);
	}else{
		$info = db('catagory')->where('class_id',$classid)->find();
		
		$filepath = $info['filepath'] == '/' ? '' : '/'.trim($info['filepath'],'/');
		$filename = $info['filename'] == 'index.html' ? '' : $info['filename'];
		$url = $filepath.'/'.$filename;
	}
	return $url;
}

function killword($str, $start=0, $length=null, $charset="utf-8", $suffix=true) {
	if(function_exists("mb_substr"))
		$slice = mb_substr($str, $start, $length, $charset);
	elseif(function_exists('iconv_substr')) {
		$slice = iconv_substr($str,$start,$length,$charset);
	}else{
		$re['utf-8']   = "/[\x01-\x7f]|[\xc2-\xdf][\x80-\xbf]|[\xe0-\xef][\x80-\xbf]{2}|[\xf0-\xff][\x80-\xbf]{3}/";
		$re['gb2312'] = "/[\x01-\x7f]|[\xb0-\xf7][\xa0-\xfe]/";
		$re['gbk']    = "/[\x01-\x7f]|[\x81-\xfe][\x40-\xfe]/";
		$re['big5']   = "/[\x01-\x7f]|[\x81-\xfe]([\x40-\x7e]|\xa1-\xfe])/";
		preg_match_all($re[$charset], $str, $match);
		$slice = join("",array_slice($match[0], $start, $length));
	}
	return $suffix ? $slice.'...' : $slice;
}
	
function killhtml($str, $length=0){
	if(is_array($str)){
		foreach($str as $k => $v) $data[$k] = killhtml($v, $length);
			 return $data;
	}

	if(!empty($length)){
		$estr = htmlspecialchars( preg_replace('/(&[a-zA-Z]{2,5};)|(\s)/','',strip_tags(str_replace('[CHPAGE]','',$str))) );
		if($length<0) return $estr;
		return killword($estr,0,$length);
	}
	return htmlspecialchars( trim(strip_tags($str)) );
}



/**
 * 实例化数据库类
 * @param string        $name 操作的数据表名称（不含前缀）
 * @param array|string  $config 数据库配置参数
 * @param bool          $force 是否强制重新连接
 * @return \think\db\Query
 */
if (!function_exists('db')) {
    function db($name = '')
    {
        return Db::connect('mysql',false)->name($name);
    }
}


/**
 * 生成上传文件名（不含扩展名）
 *
 * 说明：extend/utils/oss/OssService::setKey() 依赖本函数。
 * 原 xhadmin 框架把它放在框架 helper 里，本项目未随框架一起提供，
 * 导致 oss_status=true 时上传会报 “Call to undefined function doOrderSn()”。
 *
 * @param string $type 业务号（01 后台 / 02 api / 03 腾讯云COS ...）
 * @return string 形如 01_20261120143012_3721_a1b2c3
 */
if (!function_exists('doOrderSn')) {
    function doOrderSn($type = '01')
    {
        $type = preg_replace('/[^0-9a-zA-Z]/', '', (string) $type);
        return ($type === '' ? '01' : $type)
            . '_' . date('YmdHis')
            . '_' . str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT)
            . '_' . substr(bin2hex(random_bytes(3)), 0, 6);
    }
}

