<?php
/**
 * ============================================================================
 * 腾讯云 COS 上传（原生 cURL + COS V5 签名）
 * ----------------------------------------------------------------------------
 * 为什么不用官方 SDK：composer.json 只装了阿里云 OSS SDK 与七牛 SDK，
 * 引入 cos-php-sdk-v5 会增加部署负担，而这里只需要最简单的 PUT Object，
 * 用 COS 的 q-sign-algorithm=sha1 签名自己拼 Authorization 即可。
 *
 * 配置项（config/my.php）：
 *   tencent_oss_secretId   SecretId
 *   tencent_oss_secretKey  SecretKey
 *   tencent_oss_bucket     存储桶名称（含 APPID 后缀，如 bxb-1250000000）
 *   tencent_oss_region     地域，如 ap-guangzhou
 *   tencent_oss_domain     【可选】自定义 CDN 域名；不填则返回 COS 源站地址
 * 并把 oss_status 设为 true、oss_default_type 设为 tencent。
 * ============================================================================
 */

namespace utils\oss;

use think\facade\Log;

class TencentCosService
{
    /**
     * 上传到腾讯云 COS
     *
     * @param array $tmpInfo ['tmp_name' => 临时文件绝对路径, 'extension' => 扩展名]
     * @return string 文件完整访问地址
     * @throws \Exception 密钥缺失、文件不可读、请求失败时抛出
     */
    public static function upload($tmpInfo)
    {
        $secretId  = (string) OssService::cfg('tencent_oss_secretId');
        $secretKey = (string) OssService::cfg('tencent_oss_secretKey');
        $bucket    = (string) OssService::cfg('tencent_oss_bucket');
        $region    = (string) OssService::cfg('tencent_oss_region');

        if ($secretId === '' || $secretKey === '' || $bucket === '' || $region === '') {
            throw new \Exception('腾讯云 COS 未配置，请填写 config/my.php 的 tencent_oss_*');
        }
        if (empty($tmpInfo['tmp_name']) || !is_file($tmpInfo['tmp_name'])) {
            throw new \Exception('上传失败');
        }

        $body = @file_get_contents($tmpInfo['tmp_name']);
        if ($body === false) {
            Log::error('[腾讯云COS] 读取临时文件失败：' . $tmpInfo['tmp_name']);
            throw new \Exception('上传失败');
        }

        // 与阿里云/七牛保持一致的业务号 03，落到 doc/img/mp3/mp4/other 目录
        $key  = OssService::setKey('03', $tmpInfo);
        $host = $bucket . '.cos.' . $region . '.myqcloud.com';
        $url  = 'https://' . $host . '/' . ltrim($key, '/');
        $path = '/' . ltrim($key, '/');

        // ---- COS V5 签名 ----
        $signTime = time() . ';' . (time() + 3600);
        $signKey  = hash_hmac('sha1', $signTime, $secretKey);

        // httpString: method + "\n" + pathname + "\n" + query + "\n" + headers + "\n"
        // 只签 host 一个头，最简单也最不容易出错
        $httpString = "put\n" . $path . "\n\n" . 'host=' . $host . "\n";

        $stringToSign = "sha1\n" . $signTime . "\n" . sha1($httpString) . "\n";
        $signature    = hash_hmac('sha1', $stringToSign, $signKey);

        $authorization = 'q-sign-algorithm=sha1'
            . '&q-ak=' . $secretId
            . '&q-sign-time=' . $signTime
            . '&q-key-time=' . $signTime
            . '&q-header-list=host'
            . '&q-url-param-list='
            . '&q-signature=' . $signature;

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST  => 'PUT',
            CURLOPT_POSTFIELDS     => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 120,
            CURLOPT_HTTPHEADER     => [
                'Authorization: ' . $authorization,
                'Host: ' . $host,
                'Content-Type: ' . self::mime($tmpInfo['extension'] ?? ''),
                'Content-Length: ' . strlen($body),
            ],
        ]);
        if (stripos($host, 'cos.') !== false && strpos($host, '.myqcloud.com') !== false) {
            // 走 https，禁止 SSL 校验失败时静默降级
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
            curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);
        }

        $response = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr  = curl_error($ch);
        curl_close($ch);

        if ($response === false || $httpCode < 200 || $httpCode >= 300) {
            Log::error('[腾讯云COS] 上传失败 http=' . $httpCode
                . ' err=' . $curlErr
                . ' resp=' . substr((string) $response, 0, 500));
            throw new \Exception('上传失败');
        }

        $domain = rtrim((string) OssService::cfg('tencent_cdn_domain'), '/');
        if ($domain === '') {
            $domain = rtrim((string) OssService::cfg('tencent_oss_domain'), '/');
        }
        if ($domain !== '') {
            // 后台还有个「访问前缀」tencent_oss_schema（http/https），CDN 域名本身不带协议时用它
            if (!preg_match('#^https?://#i', $domain)) {
                $schema = strtolower((string) OssService::cfg('tencent_oss_schema', 'https'));
                if ($schema !== 'http') {
                    $schema = 'https';
                }
                $domain = $schema . '://' . $domain;
            }
            return $domain . '/' . ltrim($key, '/');
        }

        return $url;
    }

    /**
     * 按扩展名给出 Content-Type，避免浏览器下载而不是预览
     */
    private static function mime($ext)
    {
        $map = [
            'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png',
            'gif' => 'image/gif', 'bmp' => 'image/bmp', 'webp' => 'image/webp',
            'mp4' => 'video/mp4', 'mov' => 'video/quicktime', 'avi' => 'video/x-msvideo',
            'mp3' => 'audio/mpeg', 'm4a' => 'audio/mp4', 'wav' => 'audio/wav', 'ogg' => 'audio/ogg',
            'pdf' => 'application/pdf', 'zip' => 'application/zip', 'rar' => 'application/vnd.rar',
            'txt' => 'text/plain',
            'doc' => 'application/msword',
            'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'xls' => 'application/vnd.ms-excel',
            'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'ppt' => 'application/vnd.ms-powerpoint',
            'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        ];

        $ext = strtolower((string) $ext);
        return $map[$ext] ?? 'application/octet-stream';
    }
}
