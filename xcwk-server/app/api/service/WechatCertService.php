<?php

namespace app\api\service;

/**
 * 微信商户证书上传、转换与校验
 *
 * 目录规范：xcwk-server/cert/app_{id}/
 *  - apiclient_cert.pem / apiclient_key.pem
 *  - 目录 700、文件 600（Windows 下忽略）
 *  - 旧文件重命名 .bak.YmdHis，保留 30 天，不自动删除
 */
class WechatCertService
{
    private const MAX_SIZE = 2 * 1024 * 1024;

    /** 允许的扩展名 */
    private const EXTS = ['pem', 'key', 'p12'];

    /**
     * 保存上传的证书 / 私钥 / p12
     *
     * @param string $tmpPath  上传临时文件
     * @param string $origName 原始文件名
     * @param string $certType cert|key|p12
     * @param string $mchId    p12 密码（商户号）
     * @return array{cert_path:string,key_path:string,serial:string,expire:string,name:string}
     */
    public static function store(int $appId, string $tmpPath, string $origName, string $certType, string $mchId): array
    {
        if ($appId <= 0) {
            throw new \InvalidArgumentException('应用上下文异常');
        }
        if (!is_file($tmpPath)) {
            throw new \InvalidArgumentException('未收到上传文件');
        }
        $size = (int) filesize($tmpPath);
        if ($size <= 0) {
            throw new \InvalidArgumentException('上传文件为空');
        }
        if ($size > self::MAX_SIZE) {
            throw new \InvalidArgumentException('文件超过 2MB');
        }

        $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
        if (!in_array($ext, self::EXTS, true)) {
            throw new \InvalidArgumentException('仅支持 .pem / .key / .p12 文件');
        }
        if ($certType === 'p12' && $ext !== 'p12') {
            throw new \InvalidArgumentException('类型不匹配：请上传 .p12 文件');
        }
        if ($certType !== 'p12' && $ext === 'p12') {
            throw new \InvalidArgumentException('p12 文件请选择 p12 类型上传');
        }

        $content = (string) file_get_contents($tmpPath);
        if ($content === '' || stripos($content, '<?php') !== false) {
            throw new \InvalidArgumentException('文件内容不合法');
        }

        $dir = self::dir($appId);
        $result = ['cert_path' => '', 'key_path' => '', 'serial' => '', 'expire' => '', 'name' => ''];

        if ($certType === 'p12') {
            $parsed = self::parseP12($content, $mchId);
            $certFile = self::writeFile($dir, 'apiclient_cert.pem', $parsed['cert']);
            $keyFile  = self::writeFile($dir, 'apiclient_key.pem', $parsed['key']);
            $result['cert_path'] = $certFile;
            $result['key_path']  = $keyFile;
        } elseif ($certType === 'cert') {
            if (strpos($content, 'BEGIN CERTIFICATE') === false) {
                throw new \InvalidArgumentException('证书格式不符，未找到 CERTIFICATE 内容');
            }
            $result['cert_path'] = self::writeFile($dir, 'apiclient_cert.pem', $content);
        } elseif ($certType === 'key') {
            if (strpos($content, 'BEGIN') === false || strpos($content, 'PRIVATE KEY') === false) {
                throw new \InvalidArgumentException('私钥格式不符');
            }
            $result['key_path'] = self::writeFile($dir, 'apiclient_key.pem', $content);
        } else {
            throw new \InvalidArgumentException('未知的证书类型');
        }

        // 补齐同目录下的另一半，便于配对校验
        $certPath = $result['cert_path'] !== '' ? $result['cert_path'] : $dir . '/apiclient_cert.pem';
        $keyPath  = $result['key_path'] !== '' ? $result['key_path'] : $dir . '/apiclient_key.pem';

        $info = self::inspect($certPath, $keyPath);
        $result['serial'] = $info['serial'];
        $result['expire'] = $info['expire'];
        $result['name']   = basename($certPath);

        return $result;
    }

    /**
     * 校验证书：序列号、有效期、私钥配对
     *
     * @return array{serial:string,expire:string,subject:string,valid:bool}
     */
    public static function inspect(string $certPath, string $keyPath = ''): array
    {
        if (!is_file($certPath)) {
            throw new \InvalidArgumentException('证书文件不存在');
        }
        $certContent = (string) file_get_contents($certPath);
        $parsed = openssl_x509_parse($certContent);
        if (!$parsed) {
            throw new \InvalidArgumentException('证书解析失败，请确认是 PEM 格式商户证书');
        }
        $validTo = (int) ($parsed['validTo_time_t'] ?? 0);
        if ($validTo > 0 && $validTo < time()) {
            throw new \InvalidArgumentException('证书已过期（到期日 ' . date('Y-m-d', $validTo) . '）');
        }

        if ($keyPath !== '' && is_file($keyPath)) {
            $cert = openssl_x509_read($certContent);
            $key  = openssl_pkey_get_private((string) file_get_contents($keyPath));
            if (!$cert || !$key) {
                throw new \InvalidArgumentException('证书或私钥读取失败');
            }
            if (!openssl_x509_check_private_key($cert, $key)) {
                throw new \InvalidArgumentException('证书与私钥不匹配');
            }
        }

        return [
            'serial'  => strtoupper((string) ($parsed['serialNumberHex'] ?? '')),
            'expire'  => $validTo > 0 ? date('Y-m-d', $validTo) : '',
            'subject' => (string) ($parsed['name'] ?? ''),
            'valid'   => true,
        ];
    }

    /** 证书目录（自动创建，权限 700） */
    public static function dir(int $appId): string
    {
        $dir = rtrim(app()->getRootPath(), '/\\') . DIRECTORY_SEPARATOR . 'cert' . DIRECTORY_SEPARATOR . 'app_' . $appId;
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
            throw new \RuntimeException('证书目录创建失败');
        }
        @chmod($dir, 0700);

        return $dir;
    }

    /** 写文件：固定文件名、旧文件备份、权限 600 */
    private static function writeFile(string $dir, string $name, string $content): string
    {
        $path = $dir . DIRECTORY_SEPARATOR . $name;
        if (is_file($path)) {
            $bak = $path . '.bak.' . date('YmdHis');
            @rename($path, $bak);
        }
        if (file_put_contents($path, $content) === false) {
            throw new \RuntimeException('证书写入失败');
        }
        @chmod($path, 0600);

        return $path;
    }

    /**
     * p12 转 pem：密码为该应用商户号
     *
     * @return array{cert:string,key:string}
     */
    private static function parseP12(string $content, string $mchId): array
    {
        $certs = [];
        if (!openssl_pkcs12_read($content, $certs, $mchId)) {
            throw new \InvalidArgumentException('p12 密码（商户号）不匹配或文件损坏');
        }
        if (empty($certs['cert']) || empty($certs['pkey'])) {
            throw new \InvalidArgumentException('p12 中缺少证书或私钥');
        }

        return ['cert' => (string) $certs['cert'], 'key' => (string) $certs['pkey']];
    }
}
