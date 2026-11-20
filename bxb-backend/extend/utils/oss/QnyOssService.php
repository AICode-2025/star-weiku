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
use think\facade\Log;

class QnyOssService
{
	
	/**
	 * 阿里云oss上传
	 * @param  array $tempFile 本地图片路径
	 * @return string 图片上传返回的url地址
	 */
	public static function upload($tmpInfo){
		$auth = new \Qiniu\Auth(
			(string) \utils\oss\OssService::cfg('qny_oss_accessKey'),
			(string) \utils\oss\OssService::cfg('qny_oss_secretKey')
		);
		$upToken = $auth->uploadToken((string) \utils\oss\OssService::cfg('qny_oss_bucket'));
		$uploadMgr = new \Qiniu\Storage\UploadManager();
		try{
			$ret = $uploadMgr->putFile($upToken, \utils\oss\OssService::setKey('02',$tmpInfo),$tmpInfo['tmp_name']);
		}catch(\Exception $e){
			log::error('七牛云oss错误：'.print_r($e->getMessage(),true));
			throw new \Exception('上传失败');
		}
		return rtrim((string) \utils\oss\OssService::cfg('qny_oss_domain'),'/').'/'.$ret[0]['key'];
	}
    
}
