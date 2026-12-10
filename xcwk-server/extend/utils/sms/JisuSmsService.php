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

namespace utils\sms;
use think\facade\Cache;
use think\facade\Log;

class JisuSmsService
{
	
	
	/**
	 * 发送短信
	 * @param  array $data [发送参数] $data['mobile'] 发送手机号 $data['code'] 发送验证码
	 * @return  Bool
	 */
	public static function sendSms($data){
		$appkey = config('my.jisu_sms_key');
		$mobile = $data['mobile'];

		// 失败一律抛异常，交由调用方（User::sendSmsByService）按通道顺序降级；
		// 原实现失败时静默 return null，调用方无法区分成功与失败。
		$content = self::getContent($data);
		$url = "https://api.jisuapi.com/sms/send?appkey=$appkey&content=" . urlencode($content) . "&mobile=$mobile";
		$result = self::curlOpen($url, ['ssl'=>true]);
		$jsonarr = json_decode((string) $result, true);
		if (!is_array($jsonarr)) {
			Log::error('极速短信发送失败:响应非 JSON | mobile=' . $mobile . ' | raw=' . mb_substr((string) $result, 0, 200));
			throw new \Exception('极速短信响应异常');
		}
		if (($jsonarr['msg'] ?? '') === 'ok' && (int) ($jsonarr['status'] ?? -1) === 0) {
			return true;
		}
		Log::error('极速短信发送失败: ' . ($jsonarr['msg'] ?? '未知错误') . ' | mobile=' . $mobile);
		throw new \Exception('极速短信发送失败：' . ($jsonarr['msg'] ?? '未知错误'));
	}
	
	/**
	 * 获取短信模板内容
	 * @return  string
	 */
	private static function getContent($data){
		$appkey = config('my.jisu_sms_key');//您申请的APPKEY
		$templateid = config('my.jisu_sms_tempCode');//您申请的短信模板ID，根据实际情况修改
		$url = "https://api.jisuapi.com/sms/templatedetail?appkey=$appkey&templateid=$templateid";
		$result = self::curlOpen($url, ['ssl'=>true]);
		$jsonarr = json_decode($result, true);
		if($jsonarr['status'] != 0)
		{
			throw new \Exception($jsonarr['msg']);
		}
		$result = $jsonarr['result'];
		$tpl_value = $data['code'];
		$content = str_replace("@",$tpl_value,$result['content']);
		return $content;
	}
	
	private static function curlOpen($url, $config = array())
	{
		$arr = array('post' => false,'referer' => $url,'cookie' => '', 'useragent' => 'Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.0; Trident/4.0; SLCC1; .NET CLR 2.0.50727; .NET CLR 3.0.04506; customie8)', 'timeout' => 20, 'return' => true, 'proxy' => '', 'userpwd' => '', 'nobody' => false,'header'=>array(),'gzip'=>true,'ssl'=>false,'isupfile'=>false);
		$arr = array_merge($arr, $config);
		$ch = curl_init();
		 
		curl_setopt($ch, CURLOPT_URL, $url);
		curl_setopt($ch, CURLOPT_RETURNTRANSFER, $arr['return']);
		curl_setopt($ch, CURLOPT_NOBODY, $arr['nobody']); 
		curl_setopt($ch, CURLOPT_FOLLOWLOCATION, 1);
		curl_setopt($ch, CURLOPT_USERAGENT, $arr['useragent']);
		curl_setopt($ch, CURLOPT_REFERER, $arr['referer']);
		curl_setopt($ch, CURLOPT_TIMEOUT, $arr['timeout']);
		//curl_setopt($ch, CURLOPT_HEADER, true);//获取header
		if($arr['gzip']) curl_setopt($ch, CURLOPT_ENCODING, 'gzip,deflate');
		if($arr['ssl'])
		{
			curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
			curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
		}
		if(!empty($arr['cookie']))
		{
			curl_setopt($ch, CURLOPT_COOKIEJAR, $arr['cookie']);
			curl_setopt($ch, CURLOPT_COOKIEFILE, $arr['cookie']);
		}
		 
		if(!empty($arr['proxy']))
		{
			//curl_setopt($ch, CURLOPT_PROXYTYPE, CURLPROXY_HTTP); 
			curl_setopt ($ch, CURLOPT_PROXY, $arr['proxy']);
			if(!empty($arr['userpwd']))
			{           
				curl_setopt($ch,CURLOPT_PROXYUSERPWD,$arr['userpwd']);
			}       
		}   
		 
		//ip比较特殊，用键值表示
		if(!empty($arr['header']['ip']))
		{
			array_push($arr['header'],'X-FORWARDED-FOR:'.$arr['header']['ip'],'CLIENT-IP:'.$arr['header']['ip']);
			unset($arr['header']['ip']);
		}  
		$arr['header'] = array_filter($arr['header']);
		 
		if(!empty($arr['header']))
		{
			curl_setopt($ch, CURLOPT_HTTPHEADER, $arr['header']);
		}
	 
		if ($arr['post'] != false)
		{
			curl_setopt($ch, CURLOPT_POST, true);
			if(is_array($arr['post']) && $arr['isupfile'] === false)
			{
				$post = http_build_query($arr['post']);           
			}
			else
			{
				$post = $arr['post'];
			}
			curl_setopt($ch, CURLOPT_POSTFIELDS, $post);
		}   
		$result = curl_exec($ch);
		//var_dump(curl_getinfo($ch));
		curl_close($ch);
	 
		return $result;
	}
    
}
