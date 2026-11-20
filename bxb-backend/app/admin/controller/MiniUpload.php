<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use app\api\service\MiniConfig;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 小程序代码上传
 *
 * 对照商业版「系统 → 小程序上传」三步骤：
 *   1. 填写「微信小程序代码上传密钥」→ MiniUpload/saveKey
 *   2. 填写版本号 / 版本描述 → MiniUpload/uploadCode
 *   3. 到微信后台把刚上传的版本设为体验版并提交审核
 *
 * 视图 app/admin/view/mini_upload/upload.html 是独立向导页（不在 AdminCrud 列表流程里），
 * 它对后端的契约很硬，改动前先看清：
 *   - saveKey   ：$.post 后读 res.code === 200（须返回 JSON 对象）
 *   - uploadCode：回调第一行 res = JSON.parse(res)（须返回 JSON **字符串**，不能是对象）
 *
 * 真正的上传由 tools/miniprogram-ci/upload.js（微信官方 miniprogram-ci）完成，
 * 需要先在服务器上执行一次 `npm i` 安装依赖，见 tools/miniprogram-ci/README.md。
 */
class MiniUpload extends AdminCrud
{
    protected $table = 'mini_upload';
    protected $pk = 'mini_upload_id';
    protected $likeFields = ['version_id'];
    protected $defaultOrder = 'mini_upload_id desc';
    protected $exportTitles = [
        'mini_upload_id' => '编号',
        'version_id'     => '版本号',
        'version_desc'   => '版本描述',
        'createtime'     => '上传时间',
    ];

    /** cd_miniprogram 里保存上传密钥的 KV 名 */
    private const KEY_NAME = 'miniuploadkey';

    /** 第一步：上传向导页 */
    public function upload()
    {
        $key = $this->savedKey();

        return view('upload', [
            // 密钥含换行，直接塞进 JS 模板字面量会把脚本打断，先做转义
            'miniuploadkey' => $this->escapeForJsTemplate($key),
            'admin_entry'   => $this->adminEntry(),
            'version'       => (string) Db::name('mini_upload')
                ->where('app_id', AppContext::id())
                ->order('mini_upload_id desc')->value('version_id'),
        ]);
    }

    /** 第一步：保存上传密钥（KV 落库，落库格式与后台【小程序配置】一致：json_encode） */
    public function saveKey()
    {
        $key = trim((string) $this->request->param('miniuploadkey', ''));

        if ($key === '') {
            return json(['code' => 201, 'msg' => '密钥不能为空']);
        }
        if (strpos($key, 'BEGIN RSA PRIVATE KEY') === false
            && strpos($key, 'BEGIN PRIVATE KEY') === false) {
            return json(['code' => 201, 'msg' => '密钥格式不正确，请粘贴微信后台下载的 private.key 原文']);
        }

        $data = json_encode($key, JSON_UNESCAPED_UNICODE);
        $appId = AppContext::id();
        $exists = Db::name('miniprogram')->where('app_id', $appId)->where('name', self::KEY_NAME)->find();

        if ($exists) {
            Db::name('miniprogram')->where('id', $exists['id'])->update(['data' => $data]);
        } else {
            Db::name('miniprogram')->insert([
                'app_id'    => $appId,
                'name'      => self::KEY_NAME,
                'data'      => $data,
                'tenant_id' => 1,
            ]);
        }

        return json(['code' => 200, 'msg' => '上传密钥已保存']);
    }

    /**
     * 第二步：上传代码到微信
     *
     * 返回 **JSON 字符串**（视图会再 JSON.parse 一次），格式 {code,msg}。
     */
    public function uploadCode()
    {
        $version     = trim((string) $this->request->param('version', ''));
        $description = trim((string) $this->request->param('description', ''));
        $plugin      = $this->request->param('plugin', []);
        $plugin      = is_array($plugin) ? implode(',', $plugin) : (string) $plugin;

        if ($version === '') {
            return $this->ciResult(201, '版本号不得为空');
        }
        if (!preg_match('/^[0-9A-Za-z._-]{1,30}$/', $version)) {
            return $this->ciResult(201, '版本号只能包含数字、字母、点、下划线和短横线，最长 30 位');
        }

        $key = $this->savedKey();
        if ($key === '') {
            return $this->ciResult(201, '请先填写并保存上传密钥');
        }

        $appid = MiniConfig::miniAppId(AppContext::id());
        if ($appid === '') {
            return $this->ciResult(201, '请先在【小程序配置】里填写小程序 AppID');
        }

        // 项目源码目录（uni-app x 编译产物），默认 ZWXC-Star/unpackage/dist/build/mp-weixin
        $projectPath = (string) config('my.mini_program.project_path', '');
        if ($projectPath === '') {
            $projectPath = dirname(app()->getRootPath()) . '/ZWXC-Star/unpackage/dist/build/mp-weixin';
        }
        if (!is_dir($projectPath)) {
            return $this->ciResult(201, '未找到小程序源码目录：' . $projectPath
                . '。请先用 HBuilderX 发行到微信小程序，或在 config/my.php 的 mini_program.project_path 指定目录');
        }

        $node = $this->findNode();
        if ($node === '') {
            return $this->ciResult(201, '服务器未找到 node，请先安装 Node.js 18+');
        }

        $script = app()->getRootPath() . 'tools/miniprogram-ci/upload.js';
        if (!is_file($script)) {
            return $this->ciResult(201, '上传脚本缺失：tools/miniprogram-ci/upload.js');
        }
        if (!is_dir(dirname($script) . '/node_modules/miniprogram-ci')) {
            return $this->ciResult(201, '未安装 miniprogram-ci 依赖，请在服务器执行：'
                . 'cd ' . dirname($script) . ' && npm i --omit=dev');
        }

        // 密钥落到 runtime（runtime 已被 .gitignore 忽略），避免把私钥写进数据库回显
        $keyDir = app()->getRuntimePath() . 'miniprogram_ci';
        if (!is_dir($keyDir) && !mkdir($keyDir, 0755, true) && !is_dir($keyDir)) {
            return $this->ciResult(201, '创建密钥临时目录失败：' . $keyDir);
        }
        $keyFile = $keyDir . '/private.' . $appid . '.key';
        if (file_put_contents($keyFile, $key) === false) {
            return $this->ciResult(201, '写入上传密钥失败：' . $keyFile);
        }
        @chmod($keyFile, 0600);

        $result = $this->runCi($node, $script, [
            'APPID'         => $appid,
            'PROJECT_PATH'  => $projectPath,
            'PRIVATE_KEY'   => $keyFile,
            'VERSION'       => $version,
            'DESC'          => $description !== '' ? $description : ('后台上传 ' . date('Y-m-d H:i')),
            'PLUGIN'        => $plugin,
        ]);

        @unlink($keyFile);

        if (!$result['ok']) {
            return $this->ciResult(201, $result['msg']);
        }

        Db::name('mini_upload')->insert([
            'app_id'       => AppContext::id(),
            'version_id'   => $version,
            'version_desc' => $description,
            'createtime'   => time(),
            'tenant_id'    => 1,
        ]);

        return $this->ciResult(200, '上传成功！请到微信后台把 ' . $version . ' 设为体验版并提交审核');
    }

    // ---------------- 内部 ----------------

    /** 上传向导要求返回 JSON 字符串（视图会 JSON.parse 一次） */
    private function ciResult(int $code, string $msg): string
    {
        return json_encode(['code' => $code, 'msg' => $msg], JSON_UNESCAPED_UNICODE);
    }

    private function savedKey(): string
    {
        $value = MiniConfig::raw(self::KEY_NAME, AppContext::id());

        return $value === null ? '' : trim($value);
    }

    /** 后台入口名（cd_config 的 admin_entry，留空则用 admin） */
    private function adminEntry(): string
    {
        $entry = (string) config('xhadmin.admin_entry', '');

        return $entry !== '' ? $entry : 'admin';
    }

    /**
     * 密钥含 \r\n / 反引号 / ${，塞进 JS 反引号模板字符串前必须转义
     *
     * 注意：CRLF 要转成 JS 的 `\r\n` 两个转义（而不是只给 `\n`），
     * 否则 textarea 里回显的密钥会变成纯 LF，和库里存的不一致。
     */
    private function escapeForJsTemplate(string $value): string
    {
        if ($value === '') {
            return '';
        }
        $value = str_replace('\\', '\\\\', $value);
        $value = str_replace(["\r\n", "\r", "\n"], ['\\r\\n', '\\r', '\\n'], $value);
        $value = str_replace('`', '\\`', $value);

        return str_replace('${', '\\${', $value);
    }

    /** 找可用的 node 可执行文件 */
    private function findNode(): string
    {
        if (!function_exists('exec')) {
            return '';
        }
        $disabled = (string) ini_get('disable_functions');
        if ($disabled !== '' && stripos($disabled, 'exec') !== false) {
            return '';
        }

        $candidates = ['node', '/usr/local/bin/node', '/usr/bin/node'];
        foreach ($candidates as $candidate) {
            $out = [];
            $code = 0;
            @exec(escapeshellarg($candidate) . ' -v 2>&1', $out, $code);
            if ($code === 0 && !empty($out[0]) && stripos($out[0], 'v') === 0) {
                return $candidate;
            }
        }

        return '';
    }

    /**
     * 调用 node 脚本上传
     *
     * 环境变量用 putenv 注入（子进程会继承），这样 Windows / Linux 都能跑；
     * 早前写成 `K=V cmd` 前置赋值只对 Linux shell 有效。
     *
     * @param array<string,string> $env 传给脚本的环境变量
     * @return array{ok:bool,msg:string}
     */
    private function runCi(string $node, string $script, array $env): array
    {
        $backup = [];
        foreach ($env as $k => $v) {
            $backup[$k] = getenv($k);
            putenv($k . '=' . $v);
        }

        $cmd  = escapeshellarg($node) . ' ' . escapeshellarg($script) . ' 2>&1';
        $out  = [];
        $code = 0;
        @exec($cmd, $out, $code);

        foreach ($backup as $k => $v) {
            putenv($v === false ? $k : $k . '=' . $v);
        }

        $text = trim(implode("\n", $out));
        // 脚本约定：最后一行输出 JSON {ok,msg}
        $lines = $out ? explode("\n", $text) : [];
        $last  = $lines ? trim((string) end($lines)) : '';
        $json  = json_decode($last, true);

        if (is_array($json)) {
            return ['ok' => !empty($json['ok']), 'msg' => (string) ($json['msg'] ?? '')];
        }

        return ['ok' => false, 'msg' => '上传失败（退出码 ' . $code . '）：' . mb_substr($text, 0, 500)];
    }
}
