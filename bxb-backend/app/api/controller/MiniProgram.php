<?php

namespace app\api\controller;

use app\api\service\MiniConfig;
use think\facade\Cache;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 小程序配置与二维码
 * 契约：/MiniProgram/getMiniprogramConfig  /MiniProgram/getMiniQrcode  /MiniProgram/getDetailMiniQrcode
 */
class MiniProgram extends Common
{
    /**
     * 业务配置下发（KV）
     * 原版：res.data.forEach(v => v.name / v.data)，data 必须是 [{name,data}] 数组
     * 同时给出 config 键值表，便于 web/h5 直接取值
     */
    public function getMiniprogramConfig()
    {
        $appId = $this->appId;

        // cd_miniprogram 的 app_id 列由 database/patch_app_id.sql 补（未执行的库没有该列），
        // 这里做兼容：带 app_id 过滤失败时退回不带过滤，避免前端拿不到业务配置。
        try {
            $rows = Db::name('miniprogram')->where('app_id', $appId)->select()->toArray();
        } catch (\Throwable $e) {
            $rows = Db::name('miniprogram')->select()->toArray();
        }

        $cfg  = [];
        $list = [];
        foreach ($rows as $row) {
            $cfg[$row['name']] = $row['data'];
            $list[] = ['name' => $row['name'], 'data' => $row['data']];
        }

        return $this->ok(['data' => $list, 'config' => $cfg]);
    }

    /** 生成小程序码（base64 返回） */
    public function getMiniQrcode()
    {
        $scene = (string) $this->request->param('scene', '');
        $page  = (string) $this->request->param('page', 'pages/index/index');

        return $this->generateQrcode($scene, $page);
    }

    /** 素材详情小程序码 */
    public function getDetailMiniQrcode()
    {
        $sucaiId = (int) $this->request->param('sucai_id', 0);
        $scene   = 'sucai_id=' . $sucaiId;
        $page    = 'templete/detail/detail-simple';

        return $this->generateQrcode($scene, $page);
    }

    // ---------------- 内部 ----------------

    private function generateQrcode(string $scene, string $page)
    {
        // 双轨：后台【小程序配置】优先，未配置回落 config/my.php
        $appid  = MiniConfig::miniAppId();
        $secret = MiniConfig::miniAppSecret();

        if (!$appid || !$secret) {
            // 未配置时不阻塞前端（原版直接把 res 当图片地址用）
            return $this->ok('', '小程序未配置，暂无法生成二维码');
        }

        $token = $this->getAccessToken($appid, $secret);
        if (!$token) {
            return $this->ok('', '获取 access_token 失败');
        }

        $url  = 'https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=' . $token;
        $body = json_encode([
            'scene'      => $scene ?: 'index',
            'page'       => $page,
            'check_path' => false,
            'width'      => 430,
        ], JSON_UNESCAPED_UNICODE);

        $img = $this->post($url, $body);

        // 微信返回 JSON 表示出错
        if (isset($img[0]) && $img[0] === '{') {
            $err = json_decode($img, true);
            throw new ValidateException('生成二维码失败：' . ($err['errmsg'] ?? 'unknown'));
        }

        // 原版：poster_qrcode = res，data 直接给图片（base64 data URL）
        return $this->ok('data:image/png;base64,' . base64_encode($img));
    }

    private function getAccessToken(string $appid, string $secret): string
    {
        $cacheKey = 'wx_access_token_' . $appid;
        $token    = Cache::get($cacheKey);
        if ($token) {
            return $token;
        }

        $url = 'https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential'
            . '&appid=' . $appid . '&secret=' . $secret;
        $res = json_decode($this->get($url), true);

        if (empty($res['access_token'])) {
            return '';
        }

        Cache::set($cacheKey, $res['access_token'], (int) ($res['expires_in'] ?? 7200) - 200);
        return $res['access_token'];
    }

    private function get(string $url): string
    {
        $ch = curl_init();
        curl_setopt_array($ch, [CURLOPT_URL => $url, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
        $res = curl_exec($ch);
        curl_close($ch);
        return $res === false ? '' : $res;
    }

    private function post(string $url, string $body): string
    {
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL            => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $body,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        ]);
        $res = curl_exec($ch);
        curl_close($ch);
        return $res === false ? '' : $res;
    }
}
