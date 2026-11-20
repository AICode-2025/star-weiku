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
 * 配置来源：config('my.wechart_pay')
 */
class WechatPayService
{
    /** @var array */
    private $cfg;

    /** @var bool 模拟模式（开发期） */
    private $mock;

    public function __construct()
    {
        $this->cfg  = config('my.wechart_pay');
        $this->mock = (bool) config('my.pay_mock', false);
    }

    /** 非 mock 时才校验真实配置 */
    private function ensureConfigured(): void
    {
        if ($this->mock) {
            return;
        }
        if (empty($this->cfg['app_id']) || empty($this->cfg['mch_id']) || empty($this->cfg['key'])) {
            throw new \Exception('微信支付未配置，请填写 config/my.php 的 wechart_pay');
        }
    }

    /** 是否处于模拟模式 */
    public function isMock(): bool
    {
        return $this->mock;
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
     * 解析并校验回调 XML，返回数组（校验失败抛异常）
     */
    public function verifyNotify(string $xml): array
    {
        $data = $this->fromXml($xml);

        if (($data['return_code'] ?? '') !== 'SUCCESS') {
            throw new \Exception('回调通信失败');
        }

        $sign = $data['sign'] ?? '';
        unset($data['sign']);
        if ($this->sign($data) !== $sign) {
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
            'User-Agent: bxb-backend',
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
        unset($params['sign']);
        ksort($params);
        $pairs = [];
        foreach ($params as $k => $v) {
            if ($v === '' || $v === null) {
                continue;
            }
            $pairs[] = $k . '=' . $v;
        }
        $string = implode('&', $pairs) . '&key=' . $this->cfg['key'];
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
        libxml_disable_entity_loader(true);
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
}
