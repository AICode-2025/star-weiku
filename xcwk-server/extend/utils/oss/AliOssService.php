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
use OSS\OssClient;
use OSS\Core\OssException;

class AliOssService
{
	
	/**
	 * 阿里云oss上传
	 * @param  array $tempFile 本地图片路径
	 * @return string 图片上传返回的url地址
	 */
	public static function upload($tmpInfo){
		try {
			$endpoint = (string) \utils\oss\OssService::cfg('ali_oss_endpoint');
			$isCName = strpos($endpoint,'aliyuncs.com') > 0 ? false : true;
			$ossClient = new OssClient(
				\utils\oss\OssService::cfg('ali_oss_accessKeyId'),
				\utils\oss\OssService::cfg('ali_oss_accessKeySecret'),
				$endpoint,
				$isCName
			);
			$result = $ossClient->uploadFile(
				\utils\oss\OssService::cfg('ali_oss_bucket'),
				\utils\oss\OssService::setKey('01',$tmpInfo),
				$tmpInfo['tmp_name']
			);
		} catch (OssException $e) {
			log::error('阿里oss错误：'.print_r($e->getMessage(),true));
			throw new \Exception('上传失败');
		}
		return $result['info']['url'];
	}
	
}
