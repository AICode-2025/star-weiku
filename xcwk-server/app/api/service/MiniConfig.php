<?php

namespace app\api\service;

use think\facade\Db;

/**
 * 后台小程序配置（cd_miniprogram）读取
 *
 * 约定：配置缺失或为空串时返回 null / 走调用方传入的默认值，
 * 由调用方回落到原有 config/my.php 或代码内默认值，
 * 保证「后台未配置」时行为与改造前完全一致。
 */
class MiniConfig
{
    /** @var array<string,string|null> 单次请求内缓存 */
    protected static $cache = [];

    /**
     * 原始值：缺失或空串返回 null
     *
     * 注意：后台 MiniProgram::save() 落库时统一走 json_encode，
     * 所以字符串会带引号（例如 data 里存的是 "wx1234567890"），
     * 这里统一还原成裸值，否则后续 is_numeric / (int) 判断全部失效。
     */
    public static function raw(string $name, int $appId = 0)
    {
        $key = $appId . ':' . $name;
        if (!array_key_exists($key, self::$cache)) {
            $query = Db::name('miniprogram')->where('name', $name);
            if ($appId > 0) {
                try {
                    if (in_array('app_id', Db::name('miniprogram')->getTableFields(), true)) {
                        $query->where('app_id', $appId);
                    }
                } catch (\Throwable $e) {
                    // 补丁未执行时保持旧行为
                }
            }
            $value = $query->order('id asc')->value('data');
            self::$cache[$key] = self::normalize($value);
        }

        return self::$cache[$key];
    }

    /** 把 db 里的 data 归一成裸字符串；空值返回 null */
    private static function normalize($value): ?string
    {
        if ($value === null) {
            return null;
        }

        $raw = (string) $value;
        if (trim($raw) === '') {
            return null;
        }

        $decoded = json_decode($raw, true);

        if (is_scalar($decoded)) {
            $raw = (string) $decoded;
        } elseif (is_array($decoded)) {
            // 后台多选保存成数组时（save() 已 implode，这里兜底），拼成逗号串
            $raw = implode(',', array_map(static function ($item) {
                return is_scalar($item) ? (string) $item : '';
            }, $decoded));
        }

        $raw = trim($raw);

        return $raw === '' ? null : $raw;
    }

    /** 数值配置：缺失时返回 $default */
    public static function num(string $name, $default)
    {
        $value = self::raw($name);

        return $value === null || !is_numeric($value) ? $default : (float) $value;
    }

    /** 开关配置：只有明确为 1 才视为开启；缺失视为关闭 */
    public static function flag(string $name): bool
    {
        $value = self::raw($name);

        return $value !== null && (int) $value === 1;
    }

    /** 比例配置：后台既可能存 0.1 也可能存 10（百分数），统一归一到 0~1 */
    public static function rate(string $name, float $default): float
    {
        $value = self::raw($name);

        return $value === null ? self::normalizeRate($default) : self::normalizeRate((float) $value);
    }

    /** 比例归一：大于 1 视为百分数 */
    public static function normalizeRate(float $rate): float
    {
        if ($rate > 1) {
            $rate = $rate / 100;
        }

        return max(0.0, min(1.0, $rate));
    }

    /**
     * 小程序 appid
     *
     * 「双轨」统一入口：优先后台【小程序配置】里填的 mini_appid（cd_miniprogram），
     * 未配置时回落到 config/my.php 的 mini_program.app_id（.env 的 WECHAT.APP_ID）。
     * 改造前 api 侧只认 config/my.php，导致后台填了 appid/secret 也不生效。
     */
    public static function miniAppId(int $appId = 0): string
    {
        // 支付凭据表优先（按应用）
        if ($appId > 0) {
            $appid = (string) (AppWechatConfig::get($appId)['wechat_appid'] ?? '');
            if ($appid !== '') {
                return $appid;
            }
        }

        $value = self::raw('mini_appid', $appId);
        if ($value !== null) {
            return $value;
        }

        return (string) config('my.mini_program.app_id');
    }

    /** 小程序 secret，读取顺序同 miniAppId() */
    public static function miniAppSecret(int $appId = 0): string
    {
        if ($appId > 0) {
            $secret = (string) (AppWechatConfig::get($appId)['appsecret'] ?? '');
            if ($secret !== '') {
                return $secret;
            }
        }

        $value = self::raw('mini_appsecret', $appId);
        if ($value !== null) {
            return $value;
        }

        return (string) config('my.mini_program.secret');
    }

    /** 逗号分隔的整数列表；缺失返回 null */
    public static function idList(string $name): ?array
    {
        $value = self::raw($name);
        if ($value === null) {
            return null;
        }

        $ids = array_values(array_filter(array_map('intval', preg_split('/[,，\s]+/', $value))));

        return $ids ?: null;
    }
}
