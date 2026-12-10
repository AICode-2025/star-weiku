<?php

namespace app\api\service;

/**
 * 微信支付封装（原生实现，不依赖第三方 SDK）
 *
 * 支持：
 *  - JSAPI 下单（小程序 / 微信内 H5）        V2
 *  - APP 下单（Android / 鸿蒙 App）           V2
 *  - MWEB 下单（H5 浏览器）                   V2
 *  - Native 扫码下单（PC）                    V2
 *  - 支付回调验签                             V2
 *  - 商家转账到零钱（提现）                   V3（需证书）
 *
 * 配置来源：AppWechatConfig（cd_app_wechat，按应用解密）→ 默认应用回落 config('my.wechart_pay')
 */
class WechatPayService
{
    /** @var array */
    private $cfg;

    /** @var bool 模拟模式（开发期） */
    private $mock;

    /** @var int 当前应用 */
    private $appId;

    public function __construct(int $appId = 0)
    {
        $this->appId = $appId > 0 ? $appId : AppWechatConfig::defaultAppId();
        $this->cfg   = AppWechatConfig::get($this->appId);
        $this->mock  = AppWechatConfig::payMock($this->appId);
    }

    /** 非 mock 时才校验真实配置 */
    private function ensureConfigured(): void
    {
        if ($this->mock) {
            return;
        }
        if (empty($this->cfg['enabled'])) {
            throw new \Exception('该应用支付凭据已停用');
        }
        if (empty($this->cfg['app_id']) || empty($this->cfg['mch_id']) || empty($this->cfg['key'])) {
            throw new \Exception('微信支付未配置：请在后台『应用支付配置』中填写当前应用的小程序 AppID、商户号与 APIv2 密钥');
        }
    }

    /** 是否处于模拟模式 */
    public function isMock(): bool
    {
        return $this->mock;
    }

    public function appId(): int
    {
        return $this->appId;
    }

    // =========================================================
    // V2 · 统一下单
    // =========================================================

    /**
     * JSAPI 下单，返回小程序 wx.requestPayment 所需参数
     * @param string $openid     小程序 openid
     * @param string $outTradeNo 商户订单号
     * @param int    $totalFee   金额（分）
     */
    public function jsapi(string $openid, string $outTradeNo, int $totalFee, string $body, string $notifyUrl = ''): array
    {
        if ($this->mock) {
            return $this->mockPayParams($outTradeNo);
        }
        $this->ensureConfigured();

        $data = $this->unifiedOrder('JSAPI', $outTradeNo, $totalFee, $body, $notifyUrl, $openid);
        $prepayId = $data['prepay_id'];

        $time = time();
        $nonce = $this->nonce();
        $params = [
            'appId'     => $this->cfg['app_id'],
            'timeStamp' => (string) $time,
            'nonceStr'  => $nonce,
            'package'   => 'prepay_id=' . $prepayId,
            'signType'  => 'MD5',
        ];
        $params['paySign'] = $this->sign($params);

        return [
            'timeStamp' => (string) $time,
            'nonceStr'  => $nonce,
            'package'   => 'prepay_id=' . $prepayId,
            'signType'  => 'MD5',
            'paySign'   => $params['paySign'],
        ];
    }

    /**
     * Native 扫码下单，返回 code_url（前端生成二维码）
     */
    public function native(string $outTradeNo, int $totalFee, string $body, string $notifyUrl = ''): string
    {
        $data = $this->unifiedOrder('NATIVE', $outTradeNo, $totalFee, $body, $notifyUrl, '');
        return $data['code_url'];
    }

    /**
     * APP 下单（Android / 鸿蒙），返回 uni.requestPayment 的 orderInfo 字段集
     * 二次签名规则：appid/partnerid/prepayid/package/noncestr/timestamp 字典序 + key，MD5 大写
     */
    public function app(string $outTradeNo, int $totalFee, string $body, string $notifyUrl = ''): array
    {
        if ($this->mock) {
            return $this->mockAppPayParams($outTradeNo);
        }
        $this->ensureConfigured();

        $appId = $this->appPayAppId();
        $data  = $this->unifiedOrder('APP', $outTradeNo, $totalFee, $body, $notifyUrl, '', $appId);
        $params = [
            'appid'     => $appId,
            'partnerid' => (string) $this->cfg['mch_id'],
            'prepayid'  => (string) $data['prepay_id'],
            'package'   => 'Sign=WXPay',
            'noncestr'  => $this->nonce(),
            'timestamp' => (string) time(),
        ];
        $params['sign'] = $this->sign($params);
        $params['orderInfo'] = json_encode($params, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        return $params;
    }

    /**
     * MWEB 下单（H5 浏览器），返回 mweb_url（前端整页跳转）
     * @param string $sceneInfo 场景信息 JSON（如 {"h5_info":{"type":"Wap","wap_url":"...","wap_name":"..."}}）
     */
    public function mweb(string $outTradeNo, int $totalFee, string $body, string $notifyUrl = '', string $sceneInfo = ''): array
    {
        if ($this->mock) {
            return $this->mockMwebPayParams($outTradeNo);
        }
        $this->ensureConfigured();

        $data = $this->unifiedOrder('MWEB', $outTradeNo, $totalFee, $body, $notifyUrl, '', $this->h5PayAppId(), $sceneInfo);

        return [
            'mweb_url'  => (string) ($data['mweb_url'] ?? ''),
            'prepay_id' => (string) ($data['prepay_id'] ?? ''),
            'timestamp' => (string) time(),
        ];
    }

    private function unifiedOrder(string $tradeType, string $outTradeNo, int $totalFee, string $body, string $notifyUrl, string $openid, string $appId = '', string $sceneInfo = ''): array
    {
        $params = [
            'appid'            => $appId !== '' ? $appId : $this->cfg['app_id'],
            'mch_id'           => $this->cfg['mch_id'],
            'nonce_str'        => $this->nonce(),
            'body'             => $body,
            'out_trade_no'     => $outTradeNo,
            'total_fee'        => $totalFee,
            'spbill_create_ip' => request()->ip(),
            'notify_url'       => $notifyUrl ?: $this->cfg['notify_url'],
            'trade_type'       => $tradeType,
        ];
        if ($tradeType === 'JSAPI') {
            $params['openid'] = $openid;
        }
        if ($tradeType === 'MWEB' && $sceneInfo !== '') {
            $params['scene_info'] = $sceneInfo;
        }
        $params['sign'] = $this->sign($params);

        $res  = $this->post('https://api.mch.weixin.qq.com/pay/unifiedorder', $this->toXml($params));
        $data = $this->fromXml($res);

        if (($data['return_code'] ?? '') !== 'SUCCESS') {
            throw new \Exception('微信支付通信失败：' . ($data['return_msg'] ?? 'unknown'));
        }
        if (($data['result_code'] ?? '') !== 'SUCCESS') {
            throw new \Exception('微信下单失败：' . ($data['err_code_des'] ?? $data['err_code'] ?? 'unknown'));
        }

        return $data;
    }

    // =========================================================
    // V2 · 回调验签
    // =========================================================

    /**
     * 仅解析回调 XML（不验签）
     * 回调必须先解析 out_trade_no 查订单所属应用，再用该应用凭据验签。
     */
    public static function parseNotify(string $xml): array
    {
        $obj = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NOCDATA);

        return $obj ? json_decode(json_encode($obj), true) : [];
    }

    /**
     * 解析并校验回调 XML，返回数组（校验失败抛异常）
     * 先用当前密钥验签；失败且 24h 内轮换过，则用上一版密钥重试。
     */
    public function verifyNotify(string $xml): array
    {
        $data = $this->fromXml($xml);

        if (($data['return_code'] ?? '') !== 'SUCCESS') {
            throw new \Exception('回调通信失败');
        }

        $sign = $data['sign'] ?? '';
        $check = $data;
        unset($check['sign']);

        $valid = $this->sign($check) === $sign;
        if (!$valid && !empty($this->cfg['api_key_prev'])
            && (int) $this->cfg['key_rotated_at'] > 0
            && time() - (int) $this->cfg['key_rotated_at'] <= 86400) {
            $valid = $this->signWithKey($check, (string) $this->cfg['api_key_prev']) === $sign;
        }
        if (!$valid) {
            throw new \Exception('回调签名校验失败');
        }

        return $data;
    }

    /** 回调成功响应 XML */
    public function notifySuccess(): string
    {
        return '<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>';
    }

    // =========================================================
    // V3 · 商家转账到零钱（提现）
    // =========================================================

    /**
     * 商家转账（新版转账接口，需 APIv3 密钥 + 商户证书 + 转账场景）
     * 文档：POST /v3/fund-app/mch-transfer/transfer-bills
     *
     * 返回微信原始结构，state 可能为：
     *  ACCEPTED / PROCESSING / WAIT_USER_CONFIRM / TRANSFERING / SUCCESS / FAIL / CANCELLED
     *
     * @param string $openid    收款用户 openid
     * @param int    $amount    金额（分）
     * @param string $outBillNo 商户转账单号（重试必须沿用同一单号）
     */
    public function transfer(string $openid, int $amount, string $outBillNo, string $desc = '佣金提现'): array
    {
        if (empty($this->cfg['enabled'])) {
            throw new \Exception('该应用支付凭据已停用，不能发起提现转账');
        }
        if ($openid === '' || $amount <= 0 || $outBillNo === '') {
            throw new \Exception('转账参数不完整');
        }
        $missing = [];
        foreach ([
            'app_id'             => '小程序 appid',
            'mch_id'             => '商户号',
            'api_v3_key'         => 'APIv3 密钥',
            'cert_path'          => '商户证书',
            'key_path'           => '商户私钥',
            'transfer_scene_id'  => '转账场景 ID',
        ] as $key => $label) {
            if (empty($this->cfg[$key])) {
                $missing[] = $label;
            }
        }
        if ($missing) {
            throw new \Exception('转账未配置：' . implode('、', $missing));
        }
        if (!is_file((string) $this->cfg['cert_path'])) {
            throw new \Exception('转账未配置：商户证书文件不存在');
        }
        if (!is_file((string) $this->cfg['key_path'])) {
            throw new \Exception('转账未配置：商户私钥文件不存在');
        }

        $url = 'https://api.mch.weixin.qq.com/v3/fund-app/mch-transfer/transfer-bills';

        $payload = [
            'appid'              => $this->cfg['app_id'],
            'out_bill_no'        => $outBillNo,
            'transfer_scene_id'  => (string) $this->cfg['transfer_scene_id'],
            'openid'             => $openid,
            'transfer_amount'    => $amount,
            'transfer_remark'    => $desc,
        ];
        if (!empty($this->cfg['transfer_notify_url'])) {
            $payload['notify_url'] = $this->cfg['transfer_notify_url'];
        }
        if (!empty($this->cfg['transfer_scene_report_infos']) && is_array($this->cfg['transfer_scene_report_infos'])) {
            $payload['transfer_scene_report_infos'] = array_values($this->cfg['transfer_scene_report_infos']);
        }

        $body = json_encode($payload, JSON_UNESCAPED_UNICODE);

        $authorization = $this->v3Authorization('POST', $url, $body);
        $headers = [
            'Authorization: ' . $authorization,
            'Accept: application/json',
            'Content-Type: application/json',
            'User-Agent: xcwk-server',
        ];

        $res  = $this->request($url, $body, $headers, true);
        $data = json_decode($res, true);

        if (!is_array($data)) {
            throw new \Exception('转账响应异常：' . $res);
        }
        if (isset($data['code'])) {
            throw new \Exception('转账失败：' . ($data['message'] ?? $data['code']));
        }

        return $data;
    }

    /** 查询单笔转账（GET），用于提现状态同步 */
    public function queryTransfer(string $outBillNo): array
    {
        $this->ensureV3Configured();
        $url  = 'https://api.mch.weixin.qq.com/v3/fund-app/mch-transfer/transfer-bills/out-bill-no/' . rawurlencode($outBillNo);
        $res  = $this->requestGet($url, [
            'Authorization: ' . $this->v3Authorization('GET', $url, ''),
            'Accept: application/json',
            'User-Agent: xcwk-server',
        ], true);
        $data = json_decode($res, true);
        if (!is_array($data)) {
            throw new \Exception('转账查询响应异常');
        }
        if (isset($data['code'])) {
            throw new \Exception('转账查询失败：' . ($data['message'] ?? $data['code']));
        }

        return $data;
    }

    /** V3 依赖检查 */
    private function ensureV3Configured(): void
    {
        foreach ([
            'mch_id'     => '商户号',
            'api_v3_key' => 'APIv3 密钥',
            'cert_path'  => '商户证书',
            'key_path'   => '商户私钥',
        ] as $key => $label) {
            if (empty($this->cfg[$key])) {
                throw new \Exception('未配置：' . $label);
            }
        }
        if (!is_file((string) $this->cfg['cert_path']) || !is_file((string) $this->cfg['key_path'])) {
            throw new \Exception('商户证书或私钥文件不存在');
        }
    }

    /** 自检：APIv2 签名（查单，不产生订单） */
    public function checkV2(): array
    {
        try {
            if (empty($this->cfg['app_id']) || empty($this->cfg['mch_id']) || empty($this->cfg['key'])) {
                return ['ok' => false, 'msg' => '凭据不完整'];
            }
            $params = [
                'appid'        => $this->cfg['app_id'],
                'mch_id'       => $this->cfg['mch_id'],
                'out_trade_no' => 'BXBCHECK' . date('YmdHis') . mt_rand(1000, 9999),
                'nonce_str'    => $this->nonce(),
            ];
            $params['sign'] = $this->sign($params);

            $res  = $this->post('https://api.mch.weixin.qq.com/pay/orderquery', $this->toXml($params));
            $data = $this->fromXml($res);
            if (($data['return_code'] ?? '') !== 'SUCCESS') {
                return ['ok' => false, 'msg' => '通信失败：' . ($data['return_msg'] ?? 'unknown')];
            }
            if (($data['err_code'] ?? '') === 'ORDERNOTEXIST') {
                return ['ok' => true, 'msg' => '签名正确（查单返回 ORDERNOTEXIST）'];
            }
            if (($data['result_code'] ?? '') === 'SUCCESS') {
                return ['ok' => true, 'msg' => '查单成功'];
            }

            return ['ok' => false, 'msg' => '验签失败：' . ($data['err_code_des'] ?? $data['err_code'] ?? 'unknown')];
        } catch (\Throwable $e) {
            return ['ok' => false, 'msg' => mb_substr($e->getMessage(), 0, 120)];
        }
    }

    /** 自检：APIv3 密钥 + 证书序列号（GET /v3/certificates，不发起支付） */
    public function checkV3(): array
    {
        try {
            $this->ensureV3Configured();
            $url = 'https://api.mch.weixin.qq.com/v3/certificates';
            $res = $this->requestGet($url, [
                'Authorization: ' . $this->v3Authorization('GET', $url, ''),
                'Accept: application/json',
                'User-Agent: xcwk-server',
            ], true);
            $data = json_decode($res, true);
            if (!isset($data['data'][0]['encrypt_certificate'])) {
                return ['ok' => false, 'msg' => '证书接口响应异常'];
            }

            $enc  = $data['data'][0]['encrypt_certificate'];
            $raw  = base64_decode((string) ($enc['ciphertext'] ?? ''));
            $tag  = substr($raw, -16);
            $ct   = substr($raw, 0, -16);
            $plain = openssl_decrypt(
                $ct,
                'aes-256-gcm',
                (string) $this->cfg['api_v3_key'],
                OPENSSL_RAW_DATA,
                (string) ($enc['nonce'] ?? ''),
                $tag,
                (string) ($enc['associated_data'] ?? '')
            );
            if ($plain === false) {
                return ['ok' => false, 'msg' => 'APIv3 密钥解密失败'];
            }

            $serial = strtoupper((string) ($data['data'][0]['serial_no'] ?? ''));
            $local  = $this->certSerialNo();
            if ($serial !== '' && $local !== '' && $serial !== $local) {
                return ['ok' => false, 'msg' => '解密成功但证书序列号不一致（本地 ' . $local . '）'];
            }

            return ['ok' => true, 'msg' => '解密成功，证书序列号一致'];
        } catch (\Throwable $e) {
            return ['ok' => false, 'msg' => mb_substr($e->getMessage(), 0, 120)];
        }
    }

    /** 生成模拟支付参数（开发期，结构真实、值假） */
    private function mockPayParams(string $outTradeNo): array
    {
        return [
            'timeStamp' => (string) time(),
            'nonceStr'  => $this->nonce(),
            'package'   => 'prepay_id=mock_' . $outTradeNo,
            'signType'  => 'MD5',
            'paySign'   => 'MOCK_SIGN',
            'mock'      => true,
        ];
    }

    /** 模拟 APP 支付参数（结构真实、值假） */
    private function mockAppPayParams(string $outTradeNo): array
    {
        $params = [
            'appid'     => $this->appPayAppId(),
            'partnerid' => (string) ($this->cfg['mch_id'] ?: 'mock_mch'),
            'prepayid'  => 'mock_' . $outTradeNo,
            'package'   => 'Sign=WXPay',
            'noncestr'  => $this->nonce(),
            'timestamp' => (string) time(),
        ];
        $params['sign'] = 'MOCK_SIGN';
        $params['orderInfo'] = json_encode($params, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $params['mock'] = true;
        return $params;
    }

    /** 模拟 MWEB 支付参数（结构真实、值假） */
    private function mockMwebPayParams(string $outTradeNo): array
    {
        return [
            'mweb_url'  => 'https://wx.tenpay.com/cgi-bin/mmpayweb-bin/checkmweb?prepay_id=mock_' . $outTradeNo,
            'prepay_id' => 'mock_' . $outTradeNo,
            'timestamp' => (string) time(),
            'mock'      => true,
        ];
    }

    /** APP 支付 appid：优先 app_app_id，缺省回落 app_id */
    private function appPayAppId(): string
    {
        $appId = (string) ($this->cfg['app_app_id'] ?? '');
        return $appId !== '' ? $appId : (string) $this->cfg['app_id'];
    }

    /** H5(MWEB) 支付 appid：优先公众号 appid，缺省回落 app_id */
    private function h5PayAppId(): string
    {
        $appId = (string) ($this->cfg['h5_app_id'] ?? '');
        return $appId !== '' ? $appId : (string) $this->cfg['app_id'];
    }

    // =========================================================
    // 内部工具
    // =========================================================

    /** V2 签名：字典序拼接 + MD5 大写 */
    private function sign(array $params): string
    {
        return $this->signWithKey($params, (string) $this->cfg['key']);
    }

    /** 指定密钥签名（轮换兜底用） */
    private function signWithKey(array $params, string $key): string
    {
        unset($params['sign']);
        ksort($params);
        $pairs = [];
        foreach ($params as $k => $v) {
            if ($v === '' || $v === null) {
                continue;
            }
            $pairs[] = $k . '=' . $v;
        }
        $string = implode('&', $pairs) . '&key=' . $key;
        return strtoupper(md5($string));
    }

    /** V3 请求签名 */
    private function v3Authorization(string $method, string $url, string $body): string
    {
        $timestamp = time();
        $nonce     = $this->nonce();
        $path      = parse_url($url, PHP_URL_PATH);
        $message   = $method . "\n" . $path . "\n" . $timestamp . "\n" . $nonce . "\n" . $body . "\n";

        $privateKey = openssl_pkey_get_private(file_get_contents($this->cfg['key_path']));
        if (!$privateKey) {
            throw new \Exception('读取商户私钥失败');
        }
        openssl_sign($message, $signature, $privateKey, OPENSSL_ALGO_SHA256);
        $signature = base64_encode($signature);

        $serialNo = $this->certSerialNo();

        return sprintf(
            'WECHATPAY2-SHA256-RSA2048 mchid="%s",nonce_str="%s",signature="%s",timestamp="%s",serial_no="%s"',
            $this->cfg['mch_id'],
            $nonce,
            $signature,
            $timestamp,
            $serialNo
        );
    }

    /** 读取商户证书序列号 */
    private function certSerialNo(): string
    {
        $cert = file_get_contents($this->cfg['cert_path']);
        $info = openssl_x509_parse($cert);
        return strtoupper($info['serialNumberHex'] ?? '');
    }

    private function nonce(int $len = 32): string
    {
        $chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        $str = '';
        for ($i = 0; $i < $len; $i++) {
            $str .= $chars[mt_rand(0, strlen($chars) - 1)];
        }
        return $str;
    }

    private function toXml(array $data): string
    {
        $xml = '<xml>';
        foreach ($data as $k => $v) {
            $xml .= is_numeric($v) ? "<{$k}>{$v}</{$k}>" : "<{$k}><![CDATA[{$v}]]></{$k}>";
        }
        return $xml . '</xml>';
    }

    private function fromXml(string $xml): array
    {
        if (PHP_VERSION_ID < 80000) {
            libxml_disable_entity_loader(true);
        }
        $obj = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NOCDATA);
        return $obj ? json_decode(json_encode($obj), true) : [];
    }

    private function post(string $url, string $body): string
    {
        return $this->request($url, $body, [], false);
    }

    private function request(string $url, string $body, array $headers, bool $withCert = false): string
    {
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL            => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $body,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_HTTPHEADER     => $headers,
        ]);
        if ($withCert) {
            curl_setopt($ch, CURLOPT_SSLCERT, $this->cfg['cert_path']);
            curl_setopt($ch, CURLOPT_SSLKEY, $this->cfg['key_path']);
        }
        $res  = curl_exec($ch);
        $err  = curl_error($ch);
        curl_close($ch);

        if ($res === false) {
            throw new \Exception('请求微信失败：' . $err);
        }
        return $res;
    }

    /** V3 GET 请求（带商户证书） */
    private function requestGet(string $url, array $headers, bool $withCert = false): string
    {
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL            => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPGET        => true,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_HTTPHEADER     => $headers,
        ]);
        if ($withCert) {
            curl_setopt($ch, CURLOPT_SSLCERT, $this->cfg['cert_path']);
            curl_setopt($ch, CURLOPT_SSLKEY, $this->cfg['key_path']);
        }
        $res = curl_exec($ch);
        $err = curl_error($ch);
        curl_close($ch);

        if ($res === false) {
            throw new \Exception('请求微信失败：' . $err);
        }

        return $res;
    }
}
