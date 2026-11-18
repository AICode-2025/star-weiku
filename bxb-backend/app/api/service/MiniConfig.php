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

    /** 原始值：缺失或空串返回 null */
    public static function raw(string $name)
    {
        if (!array_key_exists($name, self::$cache)) {
            $value = Db::name('miniprogram')->where('name', $name)->order('id asc')->value('data');
            self::$cache[$name] = ($value === null || trim((string) $value) === '') ? null : (string) $value;
        }

        return self::$cache[$name];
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
