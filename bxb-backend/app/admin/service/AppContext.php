<?php

namespace app\admin\service;

use think\facade\Db;

/**
 * 后台多应用上下文（B1 共享契约，其他线按此调用，签名不要改）
 *
 * 会话键独立放在 admin_app 下，不写进 session('admin')：
 * session('admin') 参与 data_auth_sign 签名，追加键会导致登录态失效。
 *
 * 对外契约：
 *   id(): int                 当前应用ID（未设置返回 0）
 *   setCurrent(int $appId)    切换当前应用，未授权返回 false
 *   allowed(): array          当前账号可访问的启用应用ID
 *   isSuper(): bool           是否超管（role_id=1）
 *   byHost(string $host): ?int 域名反查应用（site 类型，精确优先，支持 *. 通配）
 */
class AppContext
{
    /** 会话根键 */
    const SESSION_ROOT = 'admin_app';

    /** 请求内应用字典缓存 */
    private static $apps = null;

    /** 请求内功能开关缓存：[app_id => ['key'=>enabled]] */
    private static $features = [];

    /** 当前应用ID */
    public static function id(): int
    {
        return (int) session(self::SESSION_ROOT . '.current_app_id');
    }

    /** 切换当前应用（仅限已授权应用） */
    public static function setCurrent(int $appId): bool
    {
        if ($appId <= 0 || !in_array($appId, self::allowed(), true)) {
            return false;
        }

        session(self::SESSION_ROOT . '.current_app_id', $appId);

        return true;
    }

    /** 当前账号可访问的启用应用ID列表 */
    public static function allowed(): array
    {
        $apps = self::apps();

        if (self::isSuper()) {
            return array_keys($apps);
        }

        $ids = session(self::SESSION_ROOT . '.allowed_app_ids');
        $ids = is_array($ids) ? array_map('intval', $ids) : [];

        return array_values(array_filter($ids, function ($id) use ($apps) {
            return isset($apps[$id]);
        }));
    }

    /** 是否超级管理员 */
    public static function isSuper(): bool
    {
        return (int) session('admin.role_id') === 1;
    }

    /** 域名反查应用ID：site 类型，精确优先，其次一级通配 */
    public static function byHost(string $host): ?int
    {
        $host = self::normalizeHost($host);
        if ($host === '') {
            return null;
        }

        static $memo = [];
        if (array_key_exists($host, $memo)) {
            return $memo[$host];
        }

        $appId = self::findDomainAppId($host);
        if ($appId === null && ($pos = strpos($host, '.')) !== false) {
            $appId = self::findDomainAppId('*.' . substr($host, $pos + 1));
        }

        $memo[$host] = $appId;

        return $appId;
    }

    // ---------------- 登录 / 会话 ----------------

    /**
     * 登录时写入应用上下文
     * 超管=全部启用应用；普通账号=cd_admin_app 授权且应用启用
     *
     * @return bool 无任何授权应用时返回 false
     */
    public static function load(int $adminUserId, int $roleId): bool
    {
        $apps = self::apps();
        $isSuper = $roleId === 1;

        if ($isSuper) {
            $ids = array_keys($apps);
        } else {
            $ids = Db::name('admin_app')
                ->where('admin_user_id', $adminUserId)
                ->where('status', 1)
                ->order('is_default desc, app_id asc')
                ->column('app_id');
            $ids = array_values(array_filter(array_map('intval', $ids), function ($id) use ($apps) {
                return isset($apps[$id]);
            }));
        }

        session(self::SESSION_ROOT . '.is_super', $isSuper);
        session(self::SESSION_ROOT . '.allowed_app_ids', $ids);

        if (!$ids) {
            session(self::SESSION_ROOT . '.current_app_id', 0);
            return false;
        }

        $current = (int) Db::name('admin_app')
            ->where('admin_user_id', $adminUserId)
            ->where('status', 1)
            ->where('is_default', 1)
            ->value('app_id');
        if (!in_array($current, $ids, true)) {
            $current = 0;
            foreach ($apps as $id => $row) {
                if (!empty($row['is_default']) && in_array($id, $ids, true)) {
                    $current = $id;
                    break;
                }
            }
        }
        if (!$current) {
            $current = $ids[0];
        }

        session(self::SESSION_ROOT . '.current_app_id', $current);

        return true;
    }

    /** 清理应用上下文 */
    public static function clear(): void
    {
        session(self::SESSION_ROOT, null);
    }

    // ---------------- 下拉与开关 ----------------

    /** 下拉数据：[{app_id,name,app_code}] */
    public static function allowedApps(): array
    {
        $apps = self::apps();
        $out  = [];
        foreach (self::allowed() as $id) {
            if (isset($apps[$id])) {
                $out[] = [
                    'app_id'   => $id,
                    'name'     => $apps[$id]['name'],
                    'app_code' => $apps[$id]['app_code'],
                ];
            }
        }

        return $out;
    }

    /** 当前应用名称 */
    public static function currentName(): string
    {
        $apps = self::apps();
        $id   = self::id();

        return isset($apps[$id]) ? (string) $apps[$id]['name'] : '';
    }

    /** 控制器对应的功能模块键（未登记=通用，返回空串） */
    public static function featureOf(string $controller): string
    {
        $map = config('feature');
        if (!is_array($map)) {
            $map = [];
        }

        return (string) ($map[$controller] ?? '');
    }

    /** 当前应用某功能是否开启（无记录=开启） */
    public static function featureEnabled(string $key): bool
    {
        if ($key === '') {
            return true;
        }

        return !in_array($key, self::disabledFeatures(), true);
    }

    /** 当前应用已关闭的功能键（无记录=开启） */
    public static function disabledFeatures(): array
    {
        $appId = self::id();
        if ($appId <= 0) {
            return [];
        }

        $features = self::featuresOf($appId);
        $out      = [];
        foreach ($features as $key => $enabled) {
            if (!$enabled) {
                $out[] = $key;
            }
        }

        return $out;
    }

    // ---------------- 内部 ----------------

    /** 启用应用字典：[app_id => row] */
    private static function apps(): array
    {
        if (self::$apps === null) {
            self::$apps = [];
            $rows = Db::name('app')
                ->where('status', 1)
                ->field('app_id,app_code,name,app_type,is_default')
                ->order('app_id asc')
                ->select()->toArray();
            foreach ($rows as $row) {
                self::$apps[(int) $row['app_id']] = $row;
            }
        }

        return self::$apps;
    }

    /** 应用功能开关：[feature_key => bool] */
    private static function featuresOf(int $appId): array
    {
        if (!isset(self::$features[$appId])) {
            $rows = Db::name('app_feature')->where('app_id', $appId)->column('enabled', 'feature_key');
            self::$features[$appId] = [];
            foreach ($rows as $key => $enabled) {
                self::$features[$appId][(string) $key] = (int) $enabled === 1;
            }
        }

        return self::$features[$appId];
    }

    /** 按域名精确查应用ID（仅 site、启用） */
    private static function findDomainAppId(string $domain): ?int
    {
        $appId = Db::name('app_domain')->alias('d')
            ->join('app a', 'a.app_id = d.app_id')
            ->where('d.domain', $domain)
            ->where('d.status', 1)
            ->where('d.usage_type', 'site')
            ->where('a.status', 1)
            ->value('d.app_id');

        return $appId === null ? null : (int) $appId;
    }

    /** 主机名规范化：去协议/端口/末尾点/路径，转小写 */
    private static function normalizeHost(string $host): string
    {
        $host = trim($host);
        if ($host === '') {
            return '';
        }

        if (strpos($host, '://') !== false) {
            $host = (string) parse_url($host, PHP_URL_HOST);
        }
        $host = strtolower(rtrim($host, '.'));
        if (strpos($host, '/') !== false) {
            $host = substr($host, 0, strpos($host, '/'));
        }
        if (strpos($host, ':') !== false) {
            $host = substr($host, 0, strpos($host, ':'));
        }

        return $host;
    }
}
