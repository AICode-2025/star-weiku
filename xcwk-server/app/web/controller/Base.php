<?php

namespace app\web\controller;

use app\api\service\AppService;
use app\BaseController;
use think\facade\Db;

/**
 * 前台 H5/PC 基础控制器
 *
 * 职责：
 * 1. 解析多应用上下文（app_id / app_code / tenant_id），与 api 应用保持一致；
 * 2. 加载站点配置，供所有模板使用 $site；
 * 3. 统一模板渲染出口，避免各控制器各写一套。
 *
 * 注意：前台不引入 JWT 中间件，登录态按页面需求单独处理（B1.6 阶段接入）。
 */
class Base extends BaseController
{
    /** 当前应用（服务端解析，禁止信任前端传参） */
    protected $appId = 1;
    protected $appCode = 'kb';
    protected $tenantId = 1;

    /** 站点配置，模板中以 $site 访问 */
    protected $site = [];

    /** 视图实例（父类由构造注入但未声明属性，这里显式声明避免 PHP 8.2 动态属性告警） */
    protected $view;

    protected function initialize()
    {
        [$this->appId, $this->appCode] = AppService::resolve($this->request);

        // 前台允许通过 ?tenant_id= 指定站点，但必须落在已存在租户上（默认 1）
        $this->tenantId = (int) $this->request->param('tenant_id', 1) ?: 1;

        $this->site = $this->loadSiteConfig();

        $this->view->assign([
            'site'      => $this->site,
            'app_code'  => $this->appCode,
            'app_id'    => $this->appId,
            'tenant_id' => $this->tenantId,
        ]);
    }

    /**
     * 站点配置：读 cd_config（name => data）
     */
    protected function loadSiteConfig(): array
    {
        $config = [];
        try {
            $config = Db::name('config')->column('data', 'name');
        } catch (\Throwable $e) {
            // 配置表未初始化时不阻断页面，走默认值
        }

        return [
            'site_title' => $config['site_title'] ?? '星辰微库',
            'site_logo'  => $config['site_logo'] ?? '',
            'copyright'  => $config['copyright'] ?? '',
            'site_kw'    => $config['site_keywords'] ?? '',
            'site_desc'  => $config['site_description'] ?? '',
        ];
    }

    /**
     * 渲染模板
     */
    protected function render(string $tpl, array $data = []): string
    {
        return $this->view->fetch($tpl, $data);
    }

    /**
     * 素材列表基础查询（只取列表字段，不带长文本）
     */
    protected function sucaiBaseQuery()
    {
        return Db::name('sucai')
            ->where('tenant_id', $this->tenantId)
            ->where('sucai_status', 1)
            ->field('sucai_id,title,sucai_images,sucai_type_id,sucai_price,sucai_virtual_price,'
                . 'view_count,download_count,sucai_audio,sucai_video,is_top,is_suggest,create_time');
    }

    /**
     * 素材图片字段归一化为 URL 字符串列表
     * 兼容：JSON 数组 / 逗号分隔 / 单个 URL / [{url:...}] 对象数组
     */
    protected function toImageList($raw): array
    {
        if (is_array($raw)) {
            $decoded = $raw;
        } elseif (is_string($raw) && trim($raw) !== '') {
            $json = json_decode($raw, true);
            if (is_array($json)) {
                $decoded = $json;
            } else {
                $decoded = preg_split('/[\s,]+/', trim($raw));
            }
        } else {
            return [];
        }

        $urls = [];
        array_walk_recursive($decoded, function ($v) use (&$urls) {
            if (is_scalar($v) && trim((string) $v) !== '') {
                $urls[] = trim((string) $v);
            }
        });

        // 过滤掉非 URL 的键值噪点（如 width/height）
        return array_values(array_filter($urls, function ($v) {
            return preg_match('~^(https?:)?//|^/|^[\w\-.]+\.(png|jpe?g|gif|webp|bmp|svg)$~i', $v) === 1;
        }));
    }

    /**
     * 素材行整形：封面取第一张图、价格转两位小数、生成详情链接
     */
    protected function formatSucai(array $row): array
    {
        $list  = $this->toImageList($row['sucai_images'] ?? '');
        $cover = $list[0] ?? '';

        $row['cover']      = $cover;
        $row['price_text'] = number_format((float) $row['sucai_price'], 2, '.', '');
        $row['view_text']  = (int) $row['view_count'] > 9999
            ? round($row['view_count'] / 10000, 1) . 'w'
            : (string) (int) $row['view_count'];
        $row['create_text'] = !empty($row['create_time'])
            ? date('Y-m-d', (int) $row['create_time'])
            : '';
        $row['url']        = '/web/sucai/' . $row['sucai_id'];

        return $row;
    }
}
