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

namespace utils\oss;


class OssService
{
	
	
	private static $filepath;	//文件存储路径
	
	/** @var array<string,string>|null cd_config 缓存 */
	private static $dbConfig = null;
	
	/**
	 * 读取 OSS 配置：优先后台「基础配置」落库的 cd_config（config 组 xhadmin），
	 * 没有再回落 config/my.php。
	 *
	 * 说明：后台 Baseconfig 把 oss_status/oss_default_type/各家密钥写进 cd_config，
	 * Admin::initialize() 会把 cd_config 整表载入 config('xhadmin')；
	 * 而 my.php 里的同名配置是部署期默认值。两边都要认，否则后台填了不生效。
	 *
	 * ⚠ 只有 admin 应用会载入 config('xhadmin')，api / web 应用不会，
	 * 所以这里再兜一层：直接按需查一次 cd_config（单次请求内缓存）。
	 * 否则小程序端上传会退化成「只认 my.php」，运营在后台配好的 OSS 等于白填。
	 *
	 * @param string $key 配置键（不含前缀）
	 * @param mixed  $default 缺省值
	 * @return mixed
	 */
	public static function cfg($key, $default = '')
	{
		$val = config('xhadmin.' . $key);
		if ($val !== null && $val !== '') {
			return $val;
		}
		
		$rows = self::dbConfig();
		if (isset($rows[$key]) && $rows[$key] !== '') {
			return $rows[$key];
		}
		
		$val = config('my.' . $key);
		if ($val === null || $val === '') {
			return $default;
		}
		
		return $val;
	}
	
	/**
	 * cd_config 全表（单次请求内只查一次）
	 * @return array<string,string>
	 */
	private static function dbConfig()
	{
		if (self::$dbConfig !== null) {
			return self::$dbConfig;
		}
		
		self::$dbConfig = [];
		try {
			$rows = \think\facade\Db::name('config')->column('data', 'name');
			if (is_array($rows)) {
				self::$dbConfig = $rows;
			}
		} catch (\Throwable $e) {
			// 未装库/未迁移时不影响本地存储流程
			self::$dbConfig = [];
		}
		
		return self::$dbConfig;
	}
	
	/**
	 * 是否启用对象存储
	 * @return bool
	 */
	public static function enabled()
	{
		$val = self::cfg('oss_status', false);
		if (is_bool($val)) {
			return $val;
		}
		return (string) $val === '1';
	}
	
	/**
	 * 设置本地存储路径
	 * @param  string type 业务号
	 * @return string 
	 */
	public static function setFilepath(){
		self::$filepath = app('http')->getName().'/'.date(config('my.upload_subdir'));
		return self::$filepath;
	}
	
	
	/**
	 * 返回本地存储完整文件路径 后台的
	 * @param  string type 业务号
	 * @return string 
	 */
	public static function getAdminFileName($filename){
		if(config('xhadmin.domain')){
			$url = config('xhadmin.domain').'/'.self::$filepath.'/'.$filename;
		}else{
			$url = ltrim(config('my.upload_dir'),'.').'/'.self::$filepath.'/'.$filename;
		}
		return $url;
	}
	
	/**
	 * 返回本地存储完整文件路径 api的
	 * @param  string type 业务号
	 * @return string 
	 */
	public static function getApiFileName($filename){
		if(config('my.api_upload_domain')){
			$url = config('my.api_upload_domain').'/'.self::$filepath.'/'.$filename;
		}else{
			$url = ltrim(config('my.upload_dir'),'.').'/'.self::$filepath.'/'.$filename;
		}
		return $url;
	}
	
	/**
	 * 图片oss存储路径
	 * @param  string type 业务号
	 * @return string 
	 */
	public static function setKey($type,$tmpInfo){
		
		$array = [
			'mp4'=>['mp4','avi','wmv','mpeg','mov'],
			'mp3'=>['mp3','m4a','amv','wav','ogg'],
			'doc'=>['doc','docx','xls','xlsx','ppt','zip','rar','txt','pdf'],
			'img'=>['jpg','jpeg','png','gif','bmp']
		];
		
		// 默认归到 other，避免扩展名不在上面四组时 $ext 未定义
		$ext = 'other';
		foreach($array as $key=>$val){
			if(in_array(strtolower($tmpInfo['extension']),$val)){
				$ext = $key;
				break;
			}
		}
		
		$filepath = $ext.'/'.doOrderSn($type).'.'.$tmpInfo['extension']; //上传路径
		return $filepath;
	}
	
	
	/**
	 * oss开始上传
	 * @param  string tmpInfo 图片临时文件信息
	 * @return string oss返回图片完整路径
	 */
	public static function OssUpload($tmpInfo){
		
		$type = (string) self::cfg('oss_default_type');
		$url  = '';
		
		switch($type){
			case 'ali';
				$url = \utils\oss\AliOssService::upload($tmpInfo);	//阿里云上传
			break;
			
			case 'qiniuyun';
				$url = \utils\oss\QnyOssService::upload($tmpInfo);	//七牛云上传
			break;
			
			case 'tencent';
				$url = \utils\oss\TencentCosService::upload($tmpInfo);	//腾讯云COS上传
			break;
		}
		
		if($url === ''){
			throw new \Exception('未识别的对象存储类型：'.$type.'，可选 ali / qiniuyun / tencent');
		}
		
		return $url;
	}
	
	
	
}
