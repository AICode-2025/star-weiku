<?php

namespace app\api\service;

use think\facade\Cache;
use think\facade\Db;

/**
 * 按应用读取微信支付凭据（cd_app_wechat）
 *
 * 约定：
 *  - 敏感字段 appsecret / api_key / api_v3_key / h5_appsecret 使用 AES-256-GCM 密文存储，
 *    密钥只来自 .env 的 CONFIG_ENC_KEY（不得写库、不得写 config）；
 *  - 非默认应用凭据缺失时 fail closed，绝不回落 kb 的全局配置；
 *  - 仅默认应用（kb）在表内无值时才回落 config('my.wechart_pay')，用于迁移过渡；
 *  - 轮换后的旧密钥（api_key_prev_enc / api_v3_key_prev_enc）只在 key_rotated_at + 24h 内可用。
 */
class AppWechatConfig
{
    private const CACHE_PREFIX = 'app:wechat:cfg:';
    private const PREV_TTL     = 86400;

    /** @var array<int,array> 单次请求内缓存 */
    private static $memo = [];

    /** 字段映射：DB 列 => 运行时键 */
    private const SECRET_FIELDS = [
        'appsecret_enc'     => 'appsecret',
        'api_key_enc'       => 'api_key',
        'api_v3_key_enc'    => 'api_v3_key',
        'h5_appsecret_enc'  => 'h5_appsecret',
    ];

    private const PREV_FIELDS = [
        'api_key_prev_enc'    => 'api_key_prev',
        'api_v3_key_prev_enc' => 'api_v3_key_prev',
    ];

    /**
     * 读取应用支付凭据（解密后）
     *
     * @return array{
     *   app_id:string,wechat_appid:string,appsecret:string,h5_app_id:string,h5_appsecret:string,
     *   app_app_id:string,mch_id:string,key:string,api_v3_key:string,cert_path:string,key_path:string,
     *   transfer_scene_id:string,notify_url:string,transfer_notify_url:string,
     *   transfer_scene_report_infos:array,api_key_prev:string,api_v3_key_prev:string,
     *   key_rotated_at:int,enabled:bool,source:string,configured:bool
     * }
     */
    public static function get(int $appId = 0): array
    {
        $appId = $appId > 0 ? $appId : self::defaultAppId();
        if (isset(self::$memo[$appId])) {
            return self::$memo[$appId];
        }

        $cacheKey = self::CACHE_PREFIX . $appId;
        $cached   = Cache::get($cacheKey);
        if (is_array($cached)) {
            self::$memo[$appId] = $cached;

            return $cached;
        }

        $cfg  = self::defaults();
        $row  = self::row($appId);
        $used = '';

        if ($row) {
            $cfg['wechat_appid']            = (string) ($row['wechat_appid'] ?? '');
            $cfg['h5_app_id']               = (string) ($row['h5_app_id'] ?? '');
            $cfg['app_app_id']              = (string) ($row['app_app_id'] ?? '');
            $cfg['mch_id']                  = (string) ($row['mch_id'] ?? '');
            $cfg['cert_path']               = (string) ($row['cert_path'] ?? '');
            $cfg['key_path']                = (string) ($row['key_path'] ?? '');
            $cfg['transfer_scene_id']       = (string) ($row['transfer_scene_id'] ?? '');
            $cfg['notify_url']              = (string) ($row['notify_url'] ?? '');
            $cfg['transfer_notify_url']     = (string) ($row['transfer_notify_url'] ?? '');
            $cfg['key_rotated_at']          = (int) ($row['key_rotated_at'] ?? 0);
            $cfg['enabled']                 = (int) ($row['enabled'] ?? 1) === 1;

            foreach (self::SECRET_FIELDS as $col => $key) {
                $cfg[$key] = self::decrypt((string) ($row[$col] ?? ''));
            }

            // 旧密钥仅在 24h 内可用，读取时计算，不依赖定时任务
            if ($cfg['key_rotated_at'] > 0 && time() - $cfg['key_rotated_at'] <= self::PREV_TTL) {
                foreach (self::PREV_FIELDS as $col => $key) {
                    $cfg[$key] = self::decrypt((string) ($row[$col] ?? ''));
                }
            }

            $used = 'db';
        }

        // 仅默认应用允许回落全局配置；其它应用缺失凭据必须 fail closed
        if (self::isDefaultApp($appId)) {
            if ($cfg['wechat_appid'] === '') {
                // 支付专用 appid 优先，其次才回落小程序登录配置
                $cfg['wechat_appid'] = (string) config('my.wechart_pay.app_id', '');
            }
            if ($cfg['wechat_appid'] === '') {
                $cfg['wechat_appid'] = (string) config('my.mini_program.app_id', '');
            }
            foreach ([
                'app_id'              => 'app_id',
                'app_app_id'          => 'app_app_id',
                'h5_app_id'           => 'h5_app_id',
                'mch_id'              => 'mch_id',
                'key'                 => 'key',
                'api_v3_key'          => 'api_v3_key',
                'cert_path'           => 'cert_path',
                'key_path'            => 'key_path',
                'notify_url'          => 'notify_url',
                'transfer_notify_url' => 'transfer_notify_url',
                'transfer_scene_id'   => 'transfer_scene_id',
            ] as $key => $globalKey) {
                if (($cfg[$key] ?? '') === '') {
                    $cfg[$key] = (string) config('my.wechart_pay.' . $globalKey, '');
                }
            }
            if ($cfg['h5_app_id'] === '') {
                $cfg['h5_app_id'] = (string) config('my.official_accounts.app_id', '');
            }
            if ($cfg['h5_appsecret'] === '') {
                $cfg['h5_appsecret'] = (string) config('my.official_accounts.secret', '');
            }
            if ($cfg['appsecret'] === '') {
                $cfg['appsecret'] = (string) config('my.mini_program.secret', '');
            }
            if (empty($cfg['transfer_scene_report_infos'])) {
                $cfg['transfer_scene_report_infos'] = (array) config('my.wechart_pay.transfer_scene_report_infos', []);
            }
            if ($used === '' && ($cfg['mch_id'] !== '' || $cfg['wechat_appid'] !== '')) {
                $used = 'config';
            }
        }

        // 转账场景说明属业务文案，非密钥；未单独配置时沿用全局，保证各应用提现可用
        if (empty($cfg['transfer_scene_report_infos'])) {
            $cfg['transfer_scene_report_infos'] = (array) config('my.wechart_pay.transfer_scene_report_infos', []);
        }

        $cfg['source']     = $used === '' ? 'none' : $used;
        $cfg['app_id']     = $cfg['wechat_appid'];
        $cfg['configured'] = $cfg['wechat_appid'] !== '' && $cfg['mch_id'] !== '' && $cfg['key'] !== '';

        self::$memo[$appId] = $cfg;
        Cache::set($cacheKey, $cfg, 3600);

        return $cfg;
    }

    /** 原始行（不解密，供后台回显掩码使用） */
    public static function row(int $appId): ?array
    {
        try {
            $row = Db::name('app_wechat')->where('app_id', $appId)->find();
        } catch (\Throwable $e) {
            return null;
        }

        return $row ?: null;
    }

    /** 默认应用（kb）ID */
    public static function defaultAppId(): int
    {
        static $defaultId = null;
        if ($defaultId !== null) {
            return $defaultId;
        }
        $defaultId = 1;
        try {
            $code = (string) config('my.default_app_code', 'kb');
            $row  = Db::name('app')->where('app_code', $code)->find();
            if ($row) {
                $defaultId = (int) $row['app_id'];
            }
        } catch (\Throwable $e) {
            // 迁移未执行时保持 1
        }

        return $defaultId;
    }

    private static function isDefaultApp(int $appId): bool
    {
        return $appId === self::defaultAppId();
    }

    /** 清当前应用凭据缓存 */
    public static function forget(int $appId): void
    {
        unset(self::$memo[$appId]);
        Cache::delete(self::CACHE_PREFIX . $appId);
        // 兼容方案中约定的缓存键
        Cache::delete('app:' . $appId . ':pay');
    }

    // ---------------- 加解密 ----------------

    public static function encrypt(string $plain): string
    {
        if ($plain === '') {
            return '';
        }
        $key = self::encKey();
        $iv  = random_bytes(12);
        $tag = '';
        $ct  = openssl_encrypt($plain, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
        if ($ct === false) {
            throw new \RuntimeException('凭据加密失败');
        }

        return 'gcm1:' . base64_encode($iv . $tag . $ct);
    }

    public static function decrypt(string $cipher): string
    {
        if ($cipher === '') {
            return '';
        }
        // 兼容迁移期明文（仅用于旧数据兜底，新写入一律密文）
        if (strpos($cipher, 'gcm1:') !== 0) {
            return $cipher;
        }
        $raw = base64_decode(substr($cipher, 5), true);
        if ($raw === false || strlen($raw) < 28) {
            return '';
        }
        $iv  = substr($raw, 0, 12);
        $tag = substr($raw, 12, 16);
        $ct  = substr($raw, 28);
        $out = openssl_decrypt($ct, 'aes-256-gcm', self::encKey(), OPENSSL_RAW_DATA, $iv, $tag);

        return $out === false ? '' : $out;
    }

    /** 加密密钥：只读 .env 的 CONFIG_ENC_KEY */
    private static function encKey(): string
    {
        $raw = (string) env('CONFIG_ENC_KEY', '');
        $raw = trim($raw);
        if ($raw === '') {
            throw new \RuntimeException('未配置 CONFIG_ENC_KEY，无法读写支付凭据');
        }
        if (strlen($raw) === 64 && ctype_xdigit($raw)) {
            return hex2bin($raw);
        }
        $decoded = base64_decode($raw, true);
        if ($decoded !== false && strlen($decoded) === 32) {
            return $decoded;
        }

        return hash('sha256', $raw, true);
    }

    /** 掩码：前 4 后 4 */
    public static function mask(string $value): string
    {
        if ($value === '') {
            return '';
        }
        $len = mb_strlen($value);
        if ($len <= 8) {
            return str_repeat('•', 8);
        }

        return mb_substr($value, 0, 4) . '••••' . mb_substr($value, -4);
    }

    // ---------------- 开关 ----------------

    /**
     * 开发期支付模拟开关：cd_config(app_id) 优先，生产环境强制关闭
     */
    public static function payMock(int $appId = 0): bool
    {
        if (!app()->isDebug()) {
            return false;
        }
        $appId = $appId > 0 ? $appId : self::defaultAppId();
        try {
            $query = Db::name('config')->where('name', 'pay_mock');
            $cols  = Db::name('config')->getTableFields();
            if (in_array('app_id', $cols, true)) {
                $query->where('app_id', $appId);
            }
            $row = $query->find();
            if ($row) {
                return (int) $row['data'] === 1;
            }
        } catch (\Throwable $e) {
            // 补丁未执行时回落旧配置
        }

        return $appId === self::defaultAppId() && (bool) config('my.pay_mock', false);
    }

    /** 提现功能开关（cd_app_feature.withdraw）：无记录视为沿用旧行为 */
    public static function withdrawEnabled(int $appId): bool
    {
        if ($appId <= 0) {
            return true;
        }
        try {
            $row = Db::name('app_feature')
                ->where('app_id', $appId)
                ->where('feature_key', 'withdraw')
                ->find();
        } catch (\Throwable $e) {
            return true;
        }

        return $row ? (int) $row['enabled'] === 1 : true;
    }

    /** 读取功能开关表（不存在时返回空数组） */
    public static function features(int $appId): array
    {
        try {
            return Db::name('app_feature')->where('app_id', $appId)->column('enabled', 'feature_key');
        } catch (\Throwable $e) {
            return [];
        }
    }

    private static function defaults(): array
    {
        return [
            'app_id'                      => '',
            'wechat_appid'                => '',
            'appsecret'                   => '',
            'h5_app_id'                   => '',
            'h5_appsecret'                => '',
            'app_app_id'                  => '',
            'mch_id'                      => '',
            'key'                         => '',
            'api_v3_key'                  => '',
            'cert_path'                   => '',
            'key_path'                    => '',
            'transfer_scene_id'           => '',
            'notify_url'                  => '',
            'transfer_notify_url'         => '',
            'transfer_scene_report_infos' => [],
            'api_key_prev'                => '',
            'api_v3_key_prev'             => '',
            'key_rotated_at'              => 0,
            'enabled'                     => true,
            'source'                      => 'none',
            'configured'                  => false,
        ];
    }
}
