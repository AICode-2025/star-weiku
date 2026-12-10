<?php

namespace app\web\controller;

/**
 * 表单提交（原版用于留言 / 举报 / 意见反馈）
 *
 * 本项目暂无留言表（cd_form / cd_message 未建），仅做入参校验并返回统一结构，
 * 需要落库时请在 docs/shared/PENDING.md 申请新表。
 */
class Form extends Base
{
    /**
     * 表单页/提交入口：/web/Form/index
     */
    public function index()
    {
        return $this->jsonOk([], '接口正常，表单落库待接入');
    }

    /**
     * 提交表单：/web/Form/submit
     */
    public function submit()
    {
        $name    = trim((string) $this->request->param('name', ''));
        $contact = trim((string) $this->request->param('contact', ''));
        $content = trim((string) $this->request->param('content', ''));

        if ($content === '') {
            return $this->jsonFail('请填写内容');
        }

        // 暂不落库，仅记录到运行日志，便于排查
        trace([
            'name'    => $name,
            'contact' => $contact,
            'content' => mb_substr($content, 0, 200),
        ], 'info');

        return $this->jsonOk([], '提交成功');
    }
}
