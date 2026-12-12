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

namespace listen;

class DoLog
{
    public function handle($event){
        // 未登录（登录页取码、会话过期后的 AJAX）不写操作日志：cd_log.username 非空约束会让请求 500
        if (empty(session(app('http')->getName().'.username'))) {
            return;
        }
        if(request()->isAjax() && !in_array(request()->action(),['index','getExtends'])){
			$content = request()->except(['s', '_pjax']);
			if ($content) {
				foreach ($content as $k => $v) {
					if (is_string($v) && strlen($v) > 200 || stripos($k, 'password') !== false) {
						unset($content[$k]);
					}
				}
			}
		
			$data['application_name'] = app('http')->getName();
			$data['username'] = session(app('http')->getName().'.username');
			$data['url'] = request()->url(true);
			$data['ip'] = request()->ip();
			$data['useragent'] = request()->server('HTTP_USER_AGENT');
			$data['content'] = json_encode($content);
			$data['create_time'] = time();
			$data['type'] = 2;
			
			db('log')->insertGetId($data);
		}   
    }
}