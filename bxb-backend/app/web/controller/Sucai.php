<?php

namespace app\web\controller;

use think\facade\Db;
use think\facade\View;

/**
 * 素材详情（路由：/web/sucai/:sucai_id）
 */
class Sucai extends Base
{
    public function index()
    {
        $sucaiId = (int) $this->request->param('sucai_id', 0);

        $row = $sucaiId > 0
            ? $this->db('sucai')->where('sucai_id', $sucaiId)->where('sucai_status', 1)->find()
            : null;

        if (!$row) {
            return $this->notFound('素材不存在或已下架');
        }

        $sucai = $this->mapSucai($row);

        // 权限判定：未解锁时不下发网盘链接/提取码、付费正文与付费文档地址
        $user     = $this->currentUser();
        $uid      = $user['user_id'] ?? 0;
        $isUnlock = $this->isUnlocked($sucaiId, $uid);
        $hasPan   = trim((string) ($sucai['sucai_pan'] ?? '')) !== '';

        $secret = [
            'sucai_pan'      => '',
            'sucai_pan_code' => '',
            'sucai_doc'      => '',
            'pay_content'    => '',
        ];
        if ($isUnlock) {
            $secret = [
                'sucai_pan'      => (string) $sucai['sucai_pan'],
                'sucai_pan_code' => (string) $sucai['sucai_pan_code'],
                'sucai_doc'      => (string) $sucai['sucai_doc'],
                'pay_content'    => (string) ($sucai['pay_content'] !== '' ? $sucai['pay_content'] : $sucai['free_content']),
            ];
        }

        // 模板不再直接输出这些字段，清空作为兜底
        $sucai['sucai_pan']      = '';
        $sucai['sucai_pan_code'] = '';
        $sucai['pay_content']    = '';

        // 浏览量 +1
        Db::name('sucai')->where('sucai_id', $sucaiId)->where('app_id', $this->appId)->inc('view_count')->update();

        // 文档预览截图（原版由转换服务生成，本项目暂无，占位为空数组）
        $docPreviewImages = [];

        // 同分类推荐
        [$suggest] = $this->sucaiPage([
            'sucai_cat_id' => $sucai['sucai_cat_id'],
            'order'        => 'hot',
        ], 1, 4);

        // 排除自身
        $suggest = array_values(array_filter($suggest, function ($item) use ($sucaiId) {
            return (int) $item['sucai_id'] !== $sucaiId;
        }));

        if (!$suggest) {
            [$suggest] = $this->sucaiPage(['order' => 'new'], 1, 4);
        }

        $this->setTitle(
            ($sucai['sucai_content'] ?: $sucai['title']) . ' - ' . $this->conf('site_title'),
            mb_substr(strip_tags((string) ($sucai['free_content'] ?: $sucai['sucai_content'])), 0, 120),
            $sucai['sucai_keyword']
        );

        View::assign([
            'sucaiInfo'          => $sucai,
            'doc_preview_images' => $docPreviewImages,
            'suggestSucaiList'   => $suggest,
            'vipList'            => json_encode($this->vipList(), JSON_UNESCAPED_UNICODE),
            'sucai_image_count'  => count($sucai['sucai_images']),
            'has_pan'            => $hasPan ? 1 : 0,
            'is_unlock'          => $isUnlock ? 1 : 0,
            'secret_json'        => json_encode($secret, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT),
        ]);

        return view('index/sucai_detail');
    }

    /**
     * 文档试看（路由：/web/preview_doc/:sucai_id）
     *
     * 原版走 xdocin 在线转换；本项目未接入转换服务，返回可直接下载/打开的原文件地址。
     */
    public function previewTrialDoc()
    {
        $sucaiId = (int) $this->request->param('sucai_id', 0);
        $row     = $sucaiId > 0 ? $this->db('sucai')->where('sucai_id', $sucaiId)->find() : null;

        if (!$row) {
            return $this->notFound('素材不存在或已下架');
        }

        // 未解锁只允许试看专用文件，不得回退到付费文档
        $user     = $this->currentUser();
        $uid      = $user['user_id'] ?? 0;
        $unlocked = $this->isUnlocked($sucaiId, $uid);

        $path = (string) ($row['trial_doc'] ?? '');
        if ($path === '' && $unlocked) {
            $path = (string) ($row['sucai_doc'] ?? '');
        }

        if ($path === '') {
            return $this->notFound('该素材暂无可试看文档');
        }

        // 远程地址直接跳转
        if (strpos($path, 'http') === 0) {
            return redirect($path);
        }

        // 本地文件：存在才跳转，否则给出提示页（避免 404/500）
        $abs = $this->app->getRootPath() . 'public' . DIRECTORY_SEPARATOR . ltrim(str_replace('/', DIRECTORY_SEPARATOR, $path), DIRECTORY_SEPARATOR);
        if (!is_file($abs)) {
            return $this->notFound('试看文档暂不可用（文件未上传）');
        }

        return redirect($this->request->domain() . $path);
    }

    protected function notFound($msg)
    {
        $home  = $this->webPrefix . '/';
        $title = htmlspecialchars($msg, ENT_QUOTES, 'UTF-8');
        $html  = <<<HTML
<!doctype html>
<html lang="zh-cn">
<head>
<meta charset="utf-8">
<title>{$title}</title>
<style>
body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#efefef;font-family:"Microsoft Yahei",sans-serif;color:#666}
.box{background:#fff;border-radius:8px;padding:48px 64px;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.06)}
h1{font-size:20px;margin:0 0 16px;color:#333}
a{display:inline-block;margin-top:16px;padding:8px 22px;border-radius:4px;background:#323a46;color:#fff;text-decoration:none}
</style>
</head>
<body>
<div class="box"><h1>{$title}</h1><div>您可以返回首页继续浏览其他内容</div><a href="{$home}">返回首页</a></div>
</body>
</html>
HTML;

        return response($html, 200);
    }
}
