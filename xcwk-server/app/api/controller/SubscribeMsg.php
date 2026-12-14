<?php

namespace app\api\controller;

use think\facade\Db;
use think\facade\Log;

/**
 * 微信订阅消息
 *
 * 契约：
 *   /SubscribeMsg/getTemplateIds  取当前应用配置的 4 个模板 ID（需登录）
 *   /SubscribeMsg/report          上报客户端 wx.requestSubscribeMessage 的授权结果（需登录）
 *
 * 说明与边界：
 *   1. 真正的「发送」不在这里。发消息统一由 app\api\service\SubscribeMessageService
 *      在业务触发点调用（助力提醒 / 专栏上新 / 积分变动 / 审核通知），失败只写日志。
 *   2. 模板 ID 由后台「小程序配置 → 订阅消息」维护，存 cd_miniprogram 的 4 个 KV：
 *      help_msg_id / subscribe_msg_id / score_msg_id / verify_id，
 *      字段键名可用 msg_fields_help 等覆盖（详见 SubscribeMessageService 注释）。
 *   3. 本仓没有「订阅授权记录表」，授权状态以微信侧为准（用户单次授权，发一次即消耗）。
 *      因此 report 只做审计日志，不落库，不上报成业务状态。
 */
class SubscribeMsg extends Common
{
    /** 允许上报的模板类型 → 配置键 */
    private const TPL_KEYS = [
        'help'      => 'help_msg_id',
        'subscribe' => 'subscribe_msg_id',
        'score'     => 'score_msg_id',
        'verify'    => 'verify_id',
    ];

    public function getTemplateIds()
    {
        $rows = $this->configRows();

        $ids = [];
        foreach (self::TPL_KEYS as $tpl => $key) {
            $ids[$tpl] = (string) ($rows[$key] ?? '');
        }

        // 字段键名覆盖（逗号分隔，顺序与微信模板字段一致）
        $fields = [];
        foreach (['help', 'subscribe', 'score', 'verify'] as $tpl) {
            $raw = (string) ($rows['msg_fields_' . $tpl] ?? '');
            $fields[$tpl] = $raw === '' ? [] : array_values(array_filter(array_map('trim', explode(',', $raw))));
        }

        return $this->ok([
            'data' => [
                'ids'      => $ids,
                'fields'   => $fields,
                'configured' => array_keys(array_filter($ids, function ($v) {
                    return $v !== '';
                })),
            ],
        ]);
    }

    public function report()
    {
        $uid    = (int) $this->optionalUid();
        $tpl    = trim((string) $this->request->param('tpl', ''));
        $status = (int) $this->request->param('status', 0);

        if (!isset(self::TPL_KEYS[$tpl])) {
            return $this->ajaxReturn($this->errorCode, '未知的模板类型');
        }

        Log::info(sprintf(
            '[subscribe-report] app=%d uid=%d tpl=%s status=%d',
            $this->appId,
            $uid,
            $tpl,
            $status
        ));

        return $this->ok(['data' => ['tpl' => $tpl, 'status' => $status]]);
    }

    /** 读当前应用的 cd_miniprogram KV（app_id 列缺失时退回全表，与 MiniProgram 一致） */
    private function configRows(): array
    {
        try {
            $rows = Db::name('miniprogram')->where('app_id', $this->appId)->select()->toArray();
        } catch (\Throwable $e) {
            $rows = Db::name('miniprogram')->select()->toArray();
        }

        $cfg = [];
        foreach ($rows as $row) {
            $cfg[$row['name']] = $row['data'];
        }

        return $cfg;
    }
}
