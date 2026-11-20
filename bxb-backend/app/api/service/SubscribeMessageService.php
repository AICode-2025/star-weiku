<?php

namespace app\api\service;

use think\facade\Cache;
use think\facade\Db;
use think\facade\Log;

/**
 * 微信小程序订阅消息
 *
 * 后台【小程序配置 → 订阅消息】里维护 4 个模板 ID（cd_miniprogram KV）：
 *   help_msg_id       助力提醒   模板字段：活动名称 / 活动进度 / 温馨提示
 *   subscribe_msg_id  专栏上新   模板字段：更新栏目 / 更新内容
 *   score_msg_id      积分变动   模板字段：当前积分 / 本次变动 / 变动时间 / 备注
 *   verify_id         审核通知   模板字段：审核内容 / 审核结果 / 备注
 *
 * ⚠ 关于字段名（thing1 / time2 ...）：
 *   微信订阅消息的 data 键不是中文标签，而是模板里字段的英文键（thing1、time2、
 *   character_string3…）。模板由运营在微信后台挑选，键名与顺序无法通过接口反查。
 *   所以这里默认按「thing1、thing2、thing3…」顺序传，允许在 cd_miniprogram 里
 *   用下面 4 个 KV 覆盖（逗号分隔，顺序与模板字段一致）：
 *     msg_fields_help / msg_fields_subscribe / msg_fields_score / msg_fields_verify
 *   例如积分模板是「thing1、thing2、time3、thing4」，就配 msg_fields_score =
 *   thing1,thing2,time3,thing4
 *   配错时微信会返回 errcode=47003 且 errmsg 里带具体字段名，照着改即可。
 *
 * 发送是非关键路径：所有失败只写日志并返回 false，绝不抛异常影响主流程。
 * 调用点一律放在事务之外（微信接口有网络耗时）。
 */
class SubscribeMessageService
{
    /** 微信订阅消息发送接口 */
    private const SEND_URL = 'https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=';

    /** access_token 接口 */
    private const TOKEN_URL = 'https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=';

    /** thing 类型上限 20 字，超出微信直接报错，这里统一截断 */
    private const THING_MAX = 20;

    // ---------------- 业务触发点 ----------------

    /**
     * 助力提醒（发给被助力者）
     *
     * @param int    $targetUid 被助力者 user_id
     * @param string $title     素材标题（活动名称）
     * @param int    $helped    已助力人数
     * @param int    $need      所需人数
     * @param int    $sucaiId   素材 ID，用于跳转详情页
     */
    public static function helpNotice(int $targetUid, string $title, int $helped, int $need, int $sucaiId = 0): bool
    {
        $templateId = self::templateId('help_msg_id');
        if ($templateId === '') {
            return false;
        }

        $data = self::buildData('msg_fields_help', [
            self::thing($title),
            self::thing($need > 0 ? $helped . '/' . $need : (string) $helped),
            self::thing($need > 0 && $helped >= $need ? '助力已完成，快去查看吧' : '还差' . max(0, $need - $helped) . '人即可解锁'),
        ]);

        return self::send($templateId, $targetUid, $data, self::sucaiPage($sucaiId));
    }

    /**
     * 积分变动提醒
     *
     * @param int    $uid      用户
     * @param float  $current  变动后积分
     * @param float  $delta    本次变动（可正可负）
     * @param string $remark   备注
     */
    public static function scoreChange(int $uid, float $current, float $delta, string $remark = ''): bool
    {
        $templateId = self::templateId('score_msg_id');
        if ($templateId === '') {
            return false;
        }

        $deltaText = ($delta >= 0 ? '+' : '') . self::trimZero($delta);

        $data = self::buildData('msg_fields_score', [
            self::thing(self::trimZero($current)),
            self::thing($deltaText),
            date('Y年n月j日 H:i'),
            self::thing($remark !== '' ? $remark : '积分变动'),
        ]);

        return self::send($templateId, $uid, $data, 'pages/my/index');
    }

    /**
     * 审核结果通知（创作者申请 / 推广申请）
     *
     * @param int    $uid     用户
     * @param string $content 审核内容
     * @param string $result  审核结果（已通过 / 未通过）
     * @param string $remark  备注
     */
    public static function verifyNotice(int $uid, string $content, string $result, string $remark = ''): bool
    {
        $templateId = self::templateId('verify_id');
        if ($templateId === '') {
            return false;
        }

        $data = self::buildData('msg_fields_verify', [
            self::thing($content),
            self::thing($result),
            self::thing($remark !== '' ? $remark : '如有疑问请联系客服'),
        ]);

        return self::send($templateId, $uid, $data, 'pages/my/index');
    }

    /**
     * 专栏（专题）上新通知
     *
     * @param int    $uid     接收用户
     * @param string $name    更新栏目
     * @param string $content 更新内容
     */
    public static function topicPublish(int $uid, string $name, string $content): bool
    {
        $templateId = self::templateId('subscribe_msg_id');
        if ($templateId === '') {
            return false;
        }

        $data = self::buildData('msg_fields_subscribe', [
            self::thing($name),
            self::thing($content),
        ]);

        return self::send($templateId, $uid, $data, 'pages/index/topic');
    }

    // ---------------- 底层发送 ----------------

    /**
     * 按 user_id 发送订阅消息
     *
     * @param array<string,array{value:string}> $data 模板字段键 => ['value' => 值]
     */
    public static function send(string $templateId, int $uid, array $data, string $page = ''): bool
    {
        if ($templateId === '' || $uid <= 0 || $data === []) {
            return false;
        }

        $openid = (string) Db::name('user')->where('user_id', $uid)->value('openid');
        if ($openid === '') {
            // 用户没走过小程序授权，静默跳过
            return false;
        }

        $token = self::accessToken();
        if ($token === '') {
            Log::warning('[订阅消息] 获取 access_token 失败，跳过发送：uid=' . $uid);
            return false;
        }

        $payload = [
            'touser'      => $openid,
            'template_id' => $templateId,
            'data'        => $data,
        ];
        if ($page !== '') {
            // 微信要求 page 不能以 / 开头，也不能带 .html 后缀
            $payload['page'] = ltrim(preg_replace('/\.html$/', '', $page), '/');
        }

        $res = self::httpPost(
            self::SEND_URL . $token,
            json_encode($payload, JSON_UNESCAPED_UNICODE)
        );

        $json = json_decode($res, true);
        $code = (int) ($json['errcode'] ?? -1);

        if ($code !== 0) {
            $message = '[订阅消息] 发送失败 uid=' . $uid . ' template=' . $templateId
                . ' errcode=' . $code . ' errmsg=' . ($json['errmsg'] ?? $res);
            // 43101 = 用户未订阅/已拒收，属正常情况，降级为 info
            if (in_array($code, [43101], true)) {
                Log::info($message);
            } else {
                Log::warning($message);
            }
            return false;
        }

        return true;
    }

    /**
     * 按顺序把值包成微信要求的 data 结构
     *
     * @param string   $mapName 可覆盖字段键的 KV 名
     * @param string[] $values  已按类型格式化的值，顺序与模板字段一致
     * @return array<string,array{value:string}>
     */
    private static function buildData(string $mapName, array $values): array
    {
        $keys = self::fieldKeys($mapName, count($values));
        $data = [];
        foreach ($values as $index => $value) {
            $key = $keys[$index] ?? ('thing' . ($index + 1));
            $data[$key] = ['value' => $value];
        }

        return $data;
    }

    /**
     * 字段键列表：优先用后台 KV 覆盖，否则按 thing1..N 顺序
     *
     * @return string[]
     */
    private static function fieldKeys(string $mapName, int $count): array
    {
        $value = MiniConfig::raw($mapName);
        if ($value !== null) {
            $keys = array_values(array_filter(array_map('trim', preg_split('/[,，\s]+/u', $value))));
            if (count($keys) >= $count) {
                return $keys;
            }
        }

        $keys = [];
        for ($i = 1; $i <= $count; $i++) {
            $keys[] = 'thing' . $i;
        }

        return $keys;
    }

    /** 读取模板 ID（后台 KV 优先） */
    private static function templateId(string $name): string
    {
        $value = MiniConfig::raw($name);

        return $value === null ? '' : trim($value);
    }

    /** access_token，带缓存（与控制器侧共用同一个 cache key） */
    private static function accessToken(): string
    {
        $appid  = MiniConfig::miniAppId();
        $secret = MiniConfig::miniAppSecret();
        if ($appid === '' || $secret === '') {
            return '';
        }

        $cacheKey = 'wx_access_token_' . $appid;
        $cached   = Cache::get($cacheKey);
        if (!empty($cached)) {
            return (string) $cached;
        }

        $res = json_decode(self::httpGet(self::TOKEN_URL . $appid . '&secret=' . $secret), true);
        $token = (string) ($res['access_token'] ?? '');
        if ($token === '') {
            return '';
        }

        Cache::set($cacheKey, $token, (int) ($res['expires_in'] ?? 7200) - 200);

        return $token;
    }

    /** thing 类型：上限 20 字，空值给占位，避免微信报 invalid data */
    private static function thing(string $value): string
    {
        $value = trim(preg_replace('/\s+/u', ' ', $value));
        if ($value === '') {
            $value = '-';
        }
        if (mb_strlen($value, 'UTF-8') > self::THING_MAX) {
            $value = mb_substr($value, 0, self::THING_MAX - 1, 'UTF-8') . '…';
        }

        return $value;
    }

    /** 浮点去尾零：10.00 → 10、10.50 → 10.5 */
    private static function trimZero(float $value): string
    {
        $text = number_format($value, 2, '.', '');

        return rtrim(rtrim($text, '0'), '.');
    }

    /** 素材详情页路径（与前端 pages.json 的分包路径一致） */
    private static function sucaiPage(int $sucaiId): string
    {
        return $sucaiId > 0 ? 'pages/index/index?sucai_id=' . $sucaiId : 'pages/index/index';
    }

    private static function httpGet(string $url): string
    {
        $ch = curl_init();
        curl_setopt_array($ch, [CURLOPT_URL => $url, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
        $res = curl_exec($ch);
        curl_close($ch);

        return $res === false ? '' : $res;
    }

    private static function httpPost(string $url, string $body): string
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
