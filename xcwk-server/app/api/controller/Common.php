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
namespace app\api\controller;
use app\api\service\AppService;
use app\api\service\WechatPayService;
use think\App;
use think\facade\Log;
use think\facade\Db;
use think\exception\FuncNotFoundException;
use think\exception\ValidateException;
use utils\Jwt;

class Common
{
    
	protected $request;
    protected $app;
	
	protected $_data;
	protected $successCode;
	protected $errorCode;
    /** 当前应用（服务端解析，禁止信任前端 tenant_id） */
    protected $appId = 1;
    protected $appCode = 'kb';
    protected $tenantId = 1;
    /** 客户端平台（X-Client-Platform：ios / android / harmony / mp-weixin / h5；空串=未上报） */
    protected $clientPlatform = '';
	
    /**
     * 构造方法
     * @access public
     * @param  App  $app  应用对象
     */
    public function __construct(App $app)
    {
		//exit('禁止访问');
        $this->app     = $app;
        $this->request = $this->app->request;
		$this->_data = $this->request->param();
		
		//判断是否是json请求
		if(!$this->request->isJson()){
			$this->_data = $this->request->param();
		}else{
			$this->_data = json_decode(file_get_contents('php://input'),true);
		}
		
		$this->_data['timestamp'] = date('Y-m-d H:i:s', time());
		
		$this->successCode = config('my.successCode');
		$this->errorCode = config('my.errorCode');

        // 多应用上下文：JwtAuth 已注入则直接用，否则按 X-App-Code/token/默认应用解析
        [$this->appId, $this->appCode] = AppService::resolve($this->request);
        $this->tenantId = (int) ($this->request->tenantId ?? 1) ?: 1;
        $this->request->appId    = $this->appId;
        $this->request->appCode  = $this->appCode;
        $this->request->tenantId = $this->tenantId;

        // 客户端平台标识（仅用于分端下单与统计，不做禁售拦截）
        $this->clientPlatform = strtolower(trim((string) $this->request->header('X-Client-Platform', '')));
        $this->request->clientPlatform = $this->clientPlatform;
		
		if(config('my.api_input_log')){
			Log::info('接口地址：'.request()->pathinfo().',接口输入：'.print_r($this->_data,true));
		}
    }
	
	 /**
     * 生成token
     * @param  uid 用户UID
     */
	protected function setToken($uid){
		$jwt = Jwt::getInstance();
		$jwt->setIss(config('my.jwt_iss'))->setAud(config('my.jwt_aud'))->setSecrect(config('my.jwt_secrect'))->setExpTime(config('my.jwt_expire_time'));
		$token = $jwt->setUid($uid)
            ->setAppId($this->appId)
            ->setAppCode($this->appCode)
            ->setTenantId($this->tenantId)
            ->encode()->getToken();
		return $token;
	}
	
	//接口返回
	// 注意：status 必须是数字！小程序响应拦截器用的是 `200 !== res.status` 严格比较
	protected function ajaxReturn($status,$msg,$data='',$token=''){
		$res = ['status'=>(int)$status,'msg'=>$msg];
		!empty($data) && $res['data'] = $data;
		!empty($token) && $res['token'] = $token;
		return json($res);
	}

	/**
	 * 成功返回（原样输出 data，保留 null / 0 / '' 等语义）
	 * 前端拦截器在 status==200 时直接把 data 交给业务代码，
	 * 部分接口用 data 的真假做判断，故不能像 ajaxReturn 那样丢空值。
	 */
	protected function ok($data = null, $msg = 'ok'){
		return json([
			'status' => (int) config('my.successCode'),
			'msg'    => $msg,
			'data'   => $data,
		]);
	}

	// ---------------- 输出字段映射（原版小程序字段名） ----------------
	// 依据 docs/shared/字段映射表.md：接口对外一律用原字段名

	protected function money($v){
		return number_format((float) $v, 2, '.', '');
	}

	/**
	 * 用户对象脱敏（不下发密码），并补齐原版小程序的 vip 嵌套对象。
	 * 原版 wxml 大量使用 userinfo.vip.vip_name / vip_level / free_times / pay_rate，
	 * 旧接口只下发扁平 vip_id，前端只能反查 vipList，属能力缺口；此处按 vip_id 补挂。
	 */
	protected function cleanUser(array $user){
		unset($user['password'], $user['session_key'], $user['access_token'], $user['refresh_token']);
		// 契约字段：公众号 openid（D-015）。列默认 NULL，未走过 H5 授权时对外统一为空串
		$user['oa_openid'] = (string) ($user['oa_openid'] ?? '');
		$user['vip'] = $this->resolveUserVip($user);
		return $user;
	}

	/**
	 * 按用户的 vip_id 取会员信息并映射为原版字段。
	 * 未开通/已过期仍返回对应套餐信息（原版也照常展示套餐名），vip_id 为 0 时返回空对象。
	 */
	protected function resolveUserVip(array $user){
		$vipId = (int) ($user['vip_id'] ?? 0);
		if ($vipId <= 0) return [];
		$row = Db::name('vip')->where('vip_id', $vipId)->where('status', 1)->find();
		return $row ? $this->mapVip($row) : [];
	}

	protected function mapVip($row){
		if (!$row) return $row;
		$row = is_object($row) && method_exists($row, 'toArray') ? $row->toArray() : (array) $row;
		$row['vip_name']     = (string) ($row['name'] ?? '');
		$row['vip_level']    = (int) ($row['level'] ?? 0);
		$row['validity_day'] = (int) ($row['days'] ?? 0);
		$row['vip_price']    = $this->money($row['price'] ?? 0);
		$row['vip_intro']    = (string) ($row['vip_intro'] ?? '');
		$row['vip_icon']     = (string) ($row['vip_icon'] ?? '');
		$row['vip_days']     = (int) ($row['days'] ?? 0);
		return $row;
	}

	protected function mapVipList(array $list){
		return array_map([$this, 'mapVip'], $list);
	}

	protected function mapCat($row){
		if (!$row) return $row;
		$row = (array) $row;
		$row['sucai_cat_name']   = (string) ($row['name'] ?? '');
		$row['sucai_cat_icon']   = (string) ($row['icon'] ?? '');
		$row['sucai_cat_sort']   = (int) ($row['sort'] ?? 0);
		$row['sucai_cat_status'] = (int) ($row['status'] ?? 0);
		$row['sucai_cat_path']   = (string) ($row['path'] ?? '');
		return $row;
	}

	/**
	 * 素材输出映射
	 * 注意：sucai_images 原版小程序会自行 JSON.parse，必须保持“原始 JSON 字符串”；
	 *       vip_id 原版为多选 varchar，小程序会用 .split(',')，故转成字符串。
	 */
	protected function mapSucai($row, bool $imagesAsArray = false){
		if (!$row) return $row;
		$row = (array) $row;
		$row['vip_id']              = (string) ($row['vip_id'] ?? '0');
		$row['sucai_images']        = $row['sucai_images'] ?? '';
		$row['sucai_price']         = $this->money($row['sucai_price'] ?? 0);
		$row['sucai_virtual_price'] = $this->money($row['sucai_virtual_price'] ?? 0);
		$row['sucai_score']         = $this->money($row['sucai_score'] ?? 0);

		// 封面：第一张图（部分模板直接取 sucai_cover）
		$images = $this->imageArr($row['sucai_images']);
		$row['sucai_cover'] = $images ? (string) ($images[0]['url'] ?? '') : '';

		if ($imagesAsArray) {
			$row['sucai_images'] = $images;
		}

		return $row;
	}

	/**
	 * 列表中的付费内容地址（文档 / 视频 / 音频）：仅已解锁（含作者本人）返回，未解锁置空
	 */
	protected function maskSucaiSecretList(array $list): array
	{
		if (!$list) return $list;

		$uid = $this->optionalUid();

		foreach ($list as $i => $row) {
			$hasSecret = trim((string) ($row['sucai_doc'] ?? '')) !== ''
				|| trim((string) ($row['sucai_video'] ?? '')) !== ''
				|| trim((string) ($row['sucai_audio'] ?? '')) !== '';
			if (!$hasSecret) continue;
			if ($uid > 0 && (int) ($row['user_id'] ?? 0) === $uid) continue;

			$access = \app\api\service\AccessService::check($uid, $row);
			if (!$access['access']) {
				$list[$i]['sucai_doc']   = '';
				$list[$i]['sucai_video'] = '';
				$list[$i]['sucai_audio'] = '';
			}
		}

		return $list;
	}

	/**
	 * @param array $list
	 * @param bool  $imagesAsArray 列表卡片（timeline-list 等）需要数组；列表页自行 JSON.parse 的保持字符串
	 */
	protected function mapSucaiList(array $list, bool $imagesAsArray = false){
		if (!$list) return [];
		$list = array_map(function ($row) use ($imagesAsArray) {
			return $this->mapSucai($row, $imagesAsArray);
		}, $list);
		return $this->attachSucaiExtra($list);
	}

	/** 把 sucai_images（JSON 字符串 / 数组）统一成 [{url,name}] */
	protected function imageArr($images): array {
		if (is_array($images)) return $images;
		$images = (string) $images;
		if ($images === '' || $images === 'null') return [];
		$decoded = json_decode($images, true);
		if (!is_array($decoded)) return [];
		$out = [];
		foreach ($decoded as $one) {
			if (is_string($one)) {
				$out[] = ['url' => $one, 'name' => basename($one)];
			} elseif (is_array($one)) {
				$out[] = ['url' => (string) ($one['url'] ?? ''), 'name' => (string) ($one['name'] ?? '')];
			}
		}
		return $out;
	}

	/** 列表补充：作者对象 / 分类名 / 类型名（模板里按原字段名取） */
	protected function attachSucaiExtra(array $list){
		if (!$list) return $list;

		$userIds = array_unique(array_filter(array_column($list, 'user_id')));
		$catIds  = array_unique(array_filter(array_column($list, 'sucai_cat_id')));
		$typeIds = array_unique(array_filter(array_column($list, 'sucai_type_id')));

		$userMap = [];
		if ($userIds) {
			$users = \think\facade\Db::name('user')->whereIn('user_id', $userIds)
				->field('user_id,nickname,headimg,user_sign,is_author')->select()->toArray();
			$userMap = array_column($users, null, 'user_id');
		}
		$catMap = [];
		if ($catIds) {
			$cats = \think\facade\Db::name('sucai_cat')->whereIn('sucai_cat_id', $catIds)
				->field('sucai_cat_id,name')->select()->toArray();
			$catMap = array_column($cats, 'name', 'sucai_cat_id');
		}
		$typeMap = [];
		if ($typeIds) {
			// 现库字段为 sucai_type_name，兼容旧结构的 name
			$types = \think\facade\Db::name('sucai_type')->whereIn('sucai_type_id', $typeIds)->select()->toArray();
			foreach ($types as $type) {
				$typeMap[$type['sucai_type_id']] = $type['sucai_type_name'] ?? ($type['name'] ?? '');
			}
		}

		$defaultUser = ['user_id' => 0, 'nickname' => '官方', 'headimg' => '', 'user_sign' => '', 'is_author' => 0];
		foreach ($list as &$item) {
			$item['user']            = $userMap[$item['user_id']] ?? $defaultUser;
			$item['author']          = $item['user'];
			$item['sucai_cat_name']  = $catMap[$item['sucai_cat_id']] ?? '';
			$item['sucai_type_name'] = $typeMap[$item['sucai_type_id']] ?? '';
		}
		unset($item);

		return $list;
	}

	protected function mapTopic($row){
		if (!$row) return $row;
		$row = (array) $row;
		$row['sucai_topic_title'] = (string) ($row['title'] ?? '');
		$row['sucai_topic_price'] = $this->money($row['price'] ?? 0);
		$row['sucai_topic_score'] = $this->money($row['sucai_score'] ?? 0);
		$row['sucai_topic_desc']  = (string) ($row['sucai_topic_desc'] ?? '');
		$row['sucai_topic_cover'] = (string) ($row['cover'] ?? '');
		return $row;
	}

	protected function mapDocIcon(array $row){
		return [
			'doc_icon_id'          => (int) ($row['doc_icon_id'] ?? 0),
			'doc_ext'              => '.' . ltrim((string) ($row['ext'] ?? ''), '.'),
			'doc_icon_text'        => (string) ($row['icon'] ?? ''),
			'doc_icon_color'       => (string) ($row['color'] ?? ''),
			'doc_icon_text_color'  => (string) ($row['doc_icon_text_color'] ?? '#333333'),
		];
	}

	protected function mapReportType(array $row){
		return [
			'sucai_report_type_id'   => (int) ($row['sucai_report_type_id'] ?? 0),
			'sucai_report_type_name' => (string) ($row['sucai_report_type_name'] ?? ($row['name'] ?? '')),
		];
	}

	/**
	 * 可选鉴权：有 token 就解析出 uid，没有/无效返回 0
	 * 用于公开接口需要识别"当前用户"的场景（如素材详情判断是否已购）
	 */
	protected function optionalUid(){
		$token = $this->request->header('Authorization');
		if(!$token || count(explode('.',$token)) <> 3){
			return 0;
		}
		try{
			$jwt = Jwt::getInstance();
			$jwt->setIss(config('my.jwt_iss'))->setAud(config('my.jwt_aud'))->setSecrect(config('my.jwt_secrect'))->setToken($token);
			if($jwt->validate() && $jwt->verify()){
				return (int)$jwt->decode()->getClaim('uid');
			}
		}catch(\Exception $e){
			return 0;
		}
		return 0;
	}
	
	/**
	 * 虚拟内容交易前的端标识记录：iOS 来源只记日志，不做任何拦截。
	 * 不信任单一来源：X-Client-Platform 为 ios 或 UA 出现 iPhone/iPad/iPod 都算 iOS 来源。
	 */
	protected function recordIOSPurchase(){
		$ua = strtolower((string) $this->request->header('user-agent', ''));
		$isIosUa = strpos($ua, 'iphone') !== false
			|| strpos($ua, 'ipad') !== false
			|| strpos($ua, 'ipod') !== false
			|| strpos($ua, 'cpu os') !== false;

		if ($this->clientPlatform === 'ios' || $isIosUa) {
			$this->logIosPurchase($isIosUa);
		}
	}

	/** 记录 iOS 来源交易（仅统计，不阻断主流程） */
	private function logIosPurchase(bool $byUa): void
	{
		try {
			Db::name('log')->insert([
				'application_name' => 'ios_purchase',
				'username'         => (string) ($this->request->userInfo ?? ''),
				'url'              => mb_substr((string) $this->request->url(), 0, 500),
				'ip'               => (string) $this->request->ip(),
				'useragent'        => mb_substr((string) $this->request->header('user-agent', ''), 0, 500),
				'content'          => json_encode([
					'platform' => $this->clientPlatform,
					'by_ua'    => $byUa,
					'app_id'   => $this->appId,
				], JSON_UNESCAPED_UNICODE),
				'type'             => 3,
				'create_time'      => time(),
			]);
		} catch (\Throwable $e) {
			Log::warning('ios_purchase 记录失败：' . $e->getMessage());
		}
	}

	/**
	 * 按客户端平台生成支付参数
	 *  - mp-weixin：JSAPI（需 openid）
	 *  - android / ios / harmony：APP 下单（返回 orderInfo）
	 *  - h5：MWEB 下单（返回 mweb_url）
	 *  - 空 / unknown：回落 JSAPI，兼容未上报端标识的历史包
	 */
	protected function buildPayParams(string $orderNo, int $totalFee, string $body, string $openid = ''){
		$pay = new WechatPayService($this->appId);

		if ($this->clientPlatform === 'android' || $this->clientPlatform === 'ios' || $this->clientPlatform === 'harmony') {
			return $pay->app($orderNo, $totalFee, $body);
		}
		if ($this->clientPlatform === 'h5') {
			return $pay->mweb($orderNo, $totalFee, $body, '', $this->h5SceneInfo());
		}
		if ($openid === '') {
			throw new ValidateException('用户信息异常');
		}
		return $pay->jsapi($openid, $orderNo, $totalFee, $body);
	}

	/** MWEB 下单的 scene_info（wap_url / wap_name 必填，取当前站点） */
	private function h5SceneInfo(): string {
		$domain = (string) request()->domain();
		if ($domain === '') {
			return '';
		}
		return json_encode([
			'h5_info' => [
				'type'     => 'Wap',
				'wap_url'  => $domain,
				'wap_name' => (string) (config('my.site_name') ?: '星辰微库'),
			],
		], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
	}

	public function __call($method, $args){
        throw new FuncNotFoundException('方法不存在',$method);
    }
	
}
