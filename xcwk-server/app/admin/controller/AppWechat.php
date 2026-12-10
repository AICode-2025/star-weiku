<?php

namespace app\admin\controller;

use app\api\service\AppWechatConfig;
use app\api\service\WechatCertService;
use app\api\service\WechatPayService;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 应用微信支付配置（仅超管）
 *
 * 依赖：T1 提供的 app\admin\service\AppContext::id() 取当前应用。
 * 未就绪时回退读取 session('admin.current_app_id')，两处都取不到则明确报错，不做猜测。
 */
class AppWechat extends Admin
{
    /** 明文非敏感字段 */
    private const PLAIN_FIELDS = [
        'wechat_appid', 'h5_app_id', 'app_app_id', 'mch_id',
        'transfer_scene_id', 'notify_url', 'transfer_notify_url',
    ];

    /** 密文字段：提交名 => 数据库列 */
    private const SECRET_FIELDS = [
        'appsecret'    => 'appsecret_enc',
        'api_key'      => 'api_key_enc',
        'api_v3_key'   => 'api_v3_key_enc',
        'h5_appsecret' => 'h5_appsecret_enc',
    ];

    public function initialize()
    {
        parent::initialize();
        if ((int) session('admin.role_id') !== 1) {
            abort(403, '仅超级管理员可访问应用支付配置');
        }
    }

    /** 配置页 */
    public function index()
    {
        $appId = $this->appId();
        $app   = Db::name('app')->where('app_id', $appId)->find();

        return view('index', [
            'appId'   => $appId,
            'appName' => $app['name'] ?? ('应用 #' . $appId),
            'appCode' => $app['app_code'] ?? '',
        ]);
    }

    /** 读取配置（掩码）+ 最近日志 */
    public function getInfo()
    {
        $appId = $this->appId();
        $row   = AppWechatConfig::row($appId) ?: [];
        $cfg   = AppWechatConfig::get($appId);

        $cert = ['name' => '', 'serial' => '', 'expire' => '', 'error' => ''];
        if ($cfg['cert_path'] !== '' && is_file($cfg['cert_path'])) {
            try {
                $info = WechatCertService::inspect($cfg['cert_path'], $cfg['key_path']);
                $cert = [
                    'name'   => basename($cfg['cert_path']),
                    'serial' => $info['serial'],
                    'expire' => $info['expire'],
                    'error'  => '',
                ];
            } catch (\Throwable $e) {
                $cert['error'] = $e->getMessage();
            }
        }

        $prevAvailable = false;
        if (!empty($row['key_rotated_at']) && time() - (int) $row['key_rotated_at'] <= 86400) {
            $prevAvailable = !empty($row['api_key_prev_enc']) || !empty($row['api_v3_key_prev_enc']);
        }

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => [
                'app_id'              => $appId,
                'wechat_appid'        => (string) ($row['wechat_appid'] ?? ''),
                'h5_app_id'           => (string) ($row['h5_app_id'] ?? ''),
                'app_app_id'          => (string) ($row['app_app_id'] ?? ''),
                'mch_id'              => (string) ($row['mch_id'] ?? ''),
                'transfer_scene_id'   => (string) ($row['transfer_scene_id'] ?? ''),
                'notify_url'          => (string) ($row['notify_url'] ?? ''),
                'transfer_notify_url' => (string) ($row['transfer_notify_url'] ?? ''),
                'enabled'             => (int) ($row['enabled'] ?? 1),
                'withdraw_enabled'    => AppWechatConfig::withdrawEnabled($appId) ? 1 : 0,
                'pay_mock'            => AppWechatConfig::payMock($appId) ? 1 : 0,
                'is_debug'            => app()->isDebug() ? 1 : 0,
                'mask'                => [
                    'appsecret'    => AppWechatConfig::mask($cfg['appsecret']),
                    'h5_appsecret' => AppWechatConfig::mask($cfg['h5_appsecret']),
                    'api_key'      => AppWechatConfig::mask($cfg['key']),
                    'api_v3_key'   => AppWechatConfig::mask($cfg['api_v3_key']),
                ],
                'cert'            => $cert,
                'cert_updated_at' => (int) ($row['cert_updated_at'] ?? 0),
                'key_rotated_at'  => (int) ($row['key_rotated_at'] ?? 0),
                'prev_available'  => $prevAvailable,
                'last_check_time' => (int) ($row['last_check_time'] ?? 0),
                'last_check_result' => (string) ($row['last_check_result'] ?? ''),
                'logs'            => $this->recentLogs($appId),
            ],
        ]);
    }

    /** 保存配置（单事务） */
    public function save()
    {
        $appId = $this->appId();
        if (!$this->request->isPost()) {
            throw new ValidateException('请求方式错误');
        }

        $post      = $this->request->post();
        $row       = AppWechatConfig::row($appId) ?: [];
        $oldCfg    = AppWechatConfig::get($appId);
        $clearMap  = (array) ($post['clear_fields'] ?? []);
        $changed   = [];
        $data      = ['app_id' => $appId, 'update_time' => time(), 'update_admin_id' => (int) session('admin.user_id')];

        // 1) 明文字段
        foreach (self::PLAIN_FIELDS as $field) {
            if (!array_key_exists($field, $post)) {
                continue;
            }
            $value = trim((string) $post[$field]);
            $this->validatePlain($field, $value);
            $old = (string) ($row[$field] ?? '');
            if ($value !== $old) {
                $data[$field] = $value;
                $changed[$field] = ['from' => AppWechatConfig::mask($old), 'to' => AppWechatConfig::mask($value)];
            }
        }

        // 2) 密文字段：留空=不修改；__CLEAR__ 或勾选清除=置空
        foreach (self::SECRET_FIELDS as $field => $col) {
            $clear = ($post[$field] ?? '') === '__CLEAR__' || in_array($field, $clearMap, true);
            $value = $clear ? '' : trim((string) ($post[$field] ?? ''));

            if (!$clear && $value === '') {
                continue;
            }
            $this->validateSecret($field, $value);

            $oldPlain = (string) ($oldCfg[($field === 'api_key' ? 'key' : ($field === 'api_v3_key' ? 'api_v3_key' : ($field === 'h5_appsecret' ? 'h5_appsecret' : 'appsecret')))] ?? '');
            if ($value === $oldPlain) {
                continue;
            }

            $data[$col] = AppWechatConfig::encrypt($value);
            $changed[$field] = $value === '' ? ['from' => AppWechatConfig::mask($oldPlain), 'to' => ''] : 'changed';

            // 主动清空时，同步丢弃该项的回滚备份，避免回滚把已清除的密钥恢复
            if ($value === '' && in_array($field, ['api_key', 'api_v3_key'], true)) {
                $data[$field === 'api_key' ? 'api_key_prev_enc' : 'api_v3_key_prev_enc'] = '';
            }

            // 3) v2/v3 密钥轮换：旧值留作 24h 验签/解密兜底（清空不轮换）
            if (in_array($field, ['api_key', 'api_v3_key'], true) && $value !== '' && $oldPlain !== '') {
                $data[$field === 'api_key' ? 'api_key_prev_enc' : 'api_v3_key_prev_enc'] = (string) ($row[$col] ?? '');
                $data['key_rotated_at'] = time();
            }
        }

        if (array_key_exists('enabled', $post)) {
            $enabled = (int) $post['enabled'] === 1 ? 1 : 0;
            if ($enabled !== (int) ($row['enabled'] ?? 1)) {
                $data['enabled']  = $enabled;
                $changed['enabled'] = ['from' => (string) ($row['enabled'] ?? 1), 'to' => (string) $enabled];
            }
        }

        $withdraw = array_key_exists('withdraw_enabled', $post) ? ((int) $post['withdraw_enabled'] === 1 ? 1 : 0) : null;

        // 模拟支付开关：写 cd_config；生产环境强制关闭，不允许开启
        $mock = null;
        if (array_key_exists('pay_mock', $post)) {
            $mock = (int) $post['pay_mock'] === 1 ? 1 : 0;
            if (!app()->isDebug() && $mock === 1) {
                throw new ValidateException('生产环境禁止开启模拟支付（pay_mock 强制关闭）');
            }
        }

        Db::startTrans();
        try {
            $exists = Db::name('app_wechat')->where('app_id', $appId)->find();
            if ($exists) {
                Db::name('app_wechat')->where('app_id', $appId)->update($data);
            } else {
                Db::name('app_wechat')->insert($data);
            }

            if ($withdraw !== null) {
                $this->saveFeature($appId, 'withdraw', $withdraw);
                $changed['withdraw'] = ['from' => '', 'to' => $withdraw ? '开启' : '关闭'];
            }

            if ($mock !== null && app()->isDebug()) {
                $this->saveConfig($appId, 'pay_mock', (string) $mock);
                $changed['pay_mock'] = ['from' => '', 'to' => $mock ? '开启' : '关闭'];
            }

            $this->audit($appId, 'save', $changed, 'ok');
            Db::commit();
        } catch (\Throwable $e) {
            Db::rollback();
            throw new ValidateException('保存失败：' . $e->getMessage());
        }

        AppWechatConfig::forget($appId);

        // 4) 保存后自检（失败不回滚配置，页面给回滚按钮）
        $check = $this->runCheck($appId);

        return json(['status' => 200, 'msg' => '保存成功', 'data' => ['check' => $check]]);
    }

    /** 证书上传：cert / key / p12 */
    public function certUpload()
    {
        $appId = $this->appId();
        $type  = (string) $this->request->post('cert_type', '');
        $file  = $this->request->file('file');
        if (!$file) {
            throw new ValidateException('请选择要上传的文件');
        }

        $row   = AppWechatConfig::row($appId) ?: [];
        $mchId = (string) ($row['mch_id'] ?? '');
        if ($type === 'p12' && $mchId === '') {
            throw new ValidateException('请先保存商户号，再上传 p12（p12 密码为商户号）');
        }

        try {
            $result = WechatCertService::store(
                $appId,
                $file->getPathname(),
                (string) $file->getOriginalName(),
                $type,
                $mchId
            );
        } catch (\Throwable $e) {
            $this->audit($appId, 'cert_upload', ['cert_type' => $type], 'fail', $e->getMessage());
            throw new ValidateException($e->getMessage());
        }

        $data = ['cert_updated_at' => time(), 'update_time' => time(), 'update_admin_id' => (int) session('admin.user_id')];
        if ($result['cert_path'] !== '') {
            $data['cert_path'] = $result['cert_path'];
        }
        if ($result['key_path'] !== '') {
            $data['key_path'] = $result['key_path'];
        }

        Db::startTrans();
        try {
            if ($row) {
                Db::name('app_wechat')->where('app_id', $appId)->update($data);
            } else {
                Db::name('app_wechat')->insert($data + ['app_id' => $appId]);
            }
            $this->audit($appId, 'cert_upload', [
                'cert_type'  => $type,
                'file'       => basename($result['cert_path'] ?: $result['key_path']),
                'serial'     => $result['serial'],
                'expire'     => $result['expire'],
            ], 'ok');
            Db::commit();
        } catch (\Throwable $e) {
            Db::rollback();
            throw new ValidateException('证书保存失败：' . $e->getMessage());
        }

        AppWechatConfig::forget($appId);
        $check = $this->runCheck($appId);

        return json(['status' => 200, 'msg' => '证书已上传', 'data' => ['cert' => $result, 'check' => $check]]);
    }

    /** 手动自检 */
    public function selfCheck()
    {
        $appId = $this->appId();
        $check = $this->runCheck($appId);
        $this->audit($appId, 'self_check', ['result' => $check['summary']], $check['ok'] ? 'ok' : 'fail');

        return json(['status' => 200, 'msg' => '自检完成', 'data' => $check]);
    }

    /** 回滚上一版密钥（24h 内） */
    public function rollback()
    {
        $appId = $this->appId();
        $row   = AppWechatConfig::row($appId);
        if (!$row) {
            throw new ValidateException('尚未配置支付凭据');
        }

        $rotatedAt = (int) ($row['key_rotated_at'] ?? 0);
        $hasPrev   = !empty($row['api_key_prev_enc']) || !empty($row['api_v3_key_prev_enc']);
        if (!$hasPrev) {
            throw new ValidateException('没有可回滚的上一版密钥');
        }
        if ($rotatedAt <= 0 || time() - $rotatedAt > 86400) {
            throw new ValidateException('超过 24 小时，上一版密钥已失效，请重新录入');
        }

        $data = ['key_rotated_at' => 0, 'update_time' => time(), 'update_admin_id' => (int) session('admin.user_id')];
        foreach (['api_key_enc' => 'api_key_prev_enc', 'api_v3_key_enc' => 'api_v3_key_prev_enc'] as $current => $prev) {
            if (!empty($row[$prev])) {
                $data[$current] = $row[$prev];
                $data[$prev]    = $row[$current];
            }
        }

        Db::startTrans();
        try {
            Db::name('app_wechat')->where('app_id', $appId)->update($data);
            $this->audit($appId, 'rollback', ['api_key' => 'rolled_back', 'api_v3_key' => 'rolled_back'], 'ok');
            Db::commit();
        } catch (\Throwable $e) {
            Db::rollback();
            throw new ValidateException('回滚失败：' . $e->getMessage());
        }

        AppWechatConfig::forget($appId);

        return json(['status' => 200, 'msg' => '已回滚上一版密钥']);
    }

    /** 最近 20 条变更记录 */
    public function logs()
    {
        return json(['status' => 200, 'msg' => 'ok', 'data' => $this->recentLogs($this->appId())]);
    }

    // ---------------- 内部 ----------------

    /**
     * 当前应用：优先 T1 契约，其次登录会话
     * 依赖 T1 的 app\admin\service\AppContext，未就绪时不做本地模拟
     */
    private function appId(): int
    {
        $id = 0;
        if (class_exists('\\app\\admin\\service\\AppContext')) {
            try {
                $id = (int) \app\admin\service\AppContext::id();
            } catch (\Throwable $e) {
                $id = 0;
            }
        }
        if ($id <= 0) {
            $id = (int) session('admin_app.current_app_id');
        }
        if ($id <= 0) {
            throw new ValidateException('应用上下文未就绪：请先在应用切换中选择应用');
        }

        return $id;
    }

    private function validatePlain(string $field, string $value): void
    {
        if ($value === '') {
            return;
        }
        switch ($field) {
            case 'wechat_appid':
            case 'h5_app_id':
            case 'app_app_id':
                if (!preg_match('/^wx[0-9a-zA-Z]{16}$/', $value)) {
                    throw new ValidateException($field . ' 格式不正确（应以 wx 开头，共 18 位）');
                }
                break;
            case 'mch_id':
                if (!preg_match('/^\d{10}$/', $value)) {
                    throw new ValidateException('商户号应为 10 位数字');
                }
                break;
            case 'transfer_scene_id':
                if (!ctype_digit($value)) {
                    throw new ValidateException('转账场景 ID 应为数字');
                }
                break;
            case 'notify_url':
            case 'transfer_notify_url':
                if (stripos($value, 'https://') !== 0 || !filter_var($value, FILTER_VALIDATE_URL)) {
                    throw new ValidateException('回调地址必须是合法的 https 地址');
                }
                break;
        }
    }

    private function validateSecret(string $field, string $value): void
    {
        if ($value === '') {
            return;
        }
        if (in_array($field, ['api_key', 'api_v3_key'], true)) {
            if (strlen($value) !== 32) {
                throw new ValidateException(($field === 'api_key' ? 'APIv2' : 'APIv3') . ' 密钥必须为 32 位');
            }

            return;
        }
        if (!preg_match('/^[0-9a-zA-Z]{32}$/', $value)) {
            throw new ValidateException(($field === 'h5_appsecret' ? '公众号 AppSecret' : 'AppSecret') . ' 应为 32 位字母数字');
        }
    }

    /** 保存功能开关（同事务） */
    private function saveFeature(int $appId, string $key, int $enabled): void
    {
        $exists = Db::name('app_feature')->where('app_id', $appId)->where('feature_key', $key)->find();
        if ($exists) {
            Db::name('app_feature')->where('id', $exists['id'])->update([
                'enabled'     => $enabled,
                'update_time' => time(),
            ]);
        } else {
            Db::name('app_feature')->insert([
                'app_id'      => $appId,
                'feature_key' => $key,
                'enabled'     => $enabled,
                'update_time' => time(),
            ]);
        }
    }

    /** 保存业务配置（同事务） */
    private function saveConfig(int $appId, string $name, string $value): void
    {
        $exist = Db::name('config')->where('app_id', $appId)->where('name', $name)->find();
        if ($exist) {
            Db::name('config')->where('id', $exist['id'])->update(['data' => $value]);
        } else {
            Db::name('config')->insert([
                'app_id'    => $appId,
                'name'      => $name,
                'data'      => $value,
                'tenant_id' => 1,
            ]);
        }
    }

    /** 写审计（同事务，日志失败即保存失败） */
    private function audit(int $appId, string $action, array $changed, string $result, string $error = ''): void
    {
        if ($error !== '') {
            $changed['error'] = mb_substr($error, 0, 200);
        }
        $admin = session('admin') ?: [];
        Db::name('app_wechat_log')->insert([
            'app_id'         => $appId,
            'admin_user_id'  => (int) ($admin['user_id'] ?? 0),
            'admin_username' => (string) ($admin['username'] ?? ''),
            'action'         => $action,
            'changed_fields' => json_encode($changed, JSON_UNESCAPED_UNICODE),
            'result'         => $result,
            'ip'             => (string) $this->request->ip(),
            'useragent'      => mb_substr((string) $this->request->header('user-agent', ''), 0, 500),
            'create_time'    => time(),
        ]);
    }

    private function recentLogs(int $appId): array
    {
        try {
            return Db::name('app_wechat_log')->where('app_id', $appId)
                ->order('id desc')->limit(20)->select()->toArray();
        } catch (\Throwable $e) {
            return [];
        }
    }

    /**
     * 自检：本地配置/证书 + 远程 v2 查单 + v3 证书接口
     * 不创建任何订单，不发起支付
     */
    private function runCheck(int $appId): array
    {
        $cfg   = AppWechatConfig::get($appId);
        $items = [];
        $ok    = true;

        $missing = [];
        foreach (['wechat_appid' => '小程序 AppID', 'mch_id' => '商户号', 'key' => 'APIv2 密钥', 'api_v3_key' => 'APIv3 密钥'] as $k => $label) {
            if (($cfg[$k] ?? '') === '') {
                $missing[] = $label;
            }
        }
        $items[] = ['name' => '凭据完整性', 'ok' => !$missing, 'msg' => $missing ? ('缺少：' . implode('、', $missing)) : '通过'];
        $ok = $ok && !$missing;

        $certOk = false;
        $certMsg = '未上传证书';
        if ($cfg['cert_path'] !== '' && $cfg['key_path'] !== '' && is_file($cfg['cert_path']) && is_file($cfg['key_path'])) {
            try {
                $info = WechatCertService::inspect($cfg['cert_path'], $cfg['key_path']);
                $certOk = true;
                $certMsg = '序列号 ' . $info['serial'] . '，到期 ' . $info['expire'];
            } catch (\Throwable $e) {
                $certMsg = $e->getMessage();
            }
        }
        $items[] = ['name' => '证书与私钥', 'ok' => $certOk, 'msg' => $certMsg];
        $ok = $ok && $certOk;

        if (!$missing) {
            try {
                $pay  = new WechatPayService($appId);
                $v2   = $pay->checkV2();
                $items[] = ['name' => 'APIv2 签名', 'ok' => $v2['ok'], 'msg' => $v2['msg']];
                $ok = $ok && $v2['ok'];

                $v3 = $pay->checkV3();
                $items[] = ['name' => 'APIv3 密钥/证书', 'ok' => $v3['ok'], 'msg' => $v3['msg']];
                $ok = $ok && $v3['ok'];
            } catch (\Throwable $e) {
                $items[] = ['name' => '远程连通性', 'ok' => false, 'msg' => mb_substr($e->getMessage(), 0, 120)];
                $ok = false;
            }
        }

        $summary = ($ok ? 'ok' : 'fail') . '|' . date('Y-m-d H:i:s') . '|'
            . implode(';', array_map(static function ($it) {
                return $it['name'] . (($it['ok'] ?? false) ? '通过' : '失败');
            }, $items));

        try {
            Db::name('app_wechat')->where('app_id', $appId)->update([
                'last_check_time'   => time(),
                'last_check_result' => mb_substr($summary, 0, 500),
            ]);
        } catch (\Throwable $e) {
            // 记录失败不影响自检结果返回
        }

        return ['ok' => $ok, 'items' => $items, 'summary' => $summary, 'time' => time()];
    }
}
