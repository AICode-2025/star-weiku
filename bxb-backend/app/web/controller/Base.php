<?php

namespace app\web\controller;

use think\App;
use think\facade\Db;
use think\facade\View;
use app\api\service\AppDomainService;

/**
 * Web 端（PC 站）公共控制器
 *
 * 职责：
 *  1. 按 Host 解析当前站点所属应用（无上下文直接拒绝，不回落默认应用）
 *  2. 读取 cd_config 站点配置，注入 template 使用的 base_config
 *  3. 统一分配容器视图（container.html）需要的公共变量
 *  4. 提供原版字段名映射（现库字段 → 视图字段），见 docs/shared/字段映射表.md
 *
 * 注意：本目录只读 api 层，不修改 api/admin 任何文件。
 */
class Base
{
    /** @var App */
    protected $app;

    /** @var \think\Request */
    protected $request;

    /** 当前站点应用 ID（由 Host 解析，>0 才允许渲染） */
    protected $appId = 0;

    /** 租户 ID（当前单租户，保留给视图/旧查询兼容） */
    protected $tenantId = 1;

    /** 站点配置（cd_config + 默认值） */
    protected $site = [];

    /** 站点挂载前缀（app 名） */
    protected $webPrefix = '/web';

    public function __construct(App $app)
    {
        $this->app     = $app;
        $this->request = $app->request;

        $this->appId = $this->resolveAppId();
        if ($this->appId <= 0) {
            // 未绑定站点域名：直接返回明确错误页，不渲染任何应用数据
            response($this->unboundHostPage(), 404)->send();
            exit;
        }

        $this->loadSiteConfig();
        $this->assignCommon();
    }

    /** Host → 当前应用；未登记域名返回 0（调用方拒绝渲染） */
    protected function resolveAppId()
    {
        $appId = (int) ($this->request->hostAppId ?? 0);
        if ($appId > 0) {
            return $appId;
        }

        return AppDomainService::resolveByHost((string) $this->request->host());
    }

    /** 按当前应用取查询构造器（Web 端查询统一入口） */
    protected function db(string $table)
    {
        return Db::name($table)->where('app_id', $this->appId);
    }

    /** 域名未绑定站点时的提示页（明确报错，避免串到其它应用数据） */
    protected function unboundHostPage()
    {
        $host  = htmlspecialchars((string) $this->request->host(), ENT_QUOTES, 'UTF-8');
        $title = '站点域名未绑定';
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
</style>
</head>
<body>
<div class="box"><h1>{$title}</h1><div>域名 {$host} 尚未绑定任何应用站点，请联系管理员</div></div>
</body>
</html>
HTML;

        return $html;
    }

    // ----------------------------------------------------------------
    // 站点配置
    // ----------------------------------------------------------------

    protected function loadSiteConfig()
    {
        $rows = [];
        try {
            $rows = $this->db('config')
                ->where('tenant_id', $this->tenantId)
                ->column('data', 'name') ?: [];
        } catch (\Throwable $e) {
            $rows = [];
        }

        $base = [
            'site_title'          => $rows['site_title'] ?? '星辰微库',
            'copyright'           => ($rows['copyright'] ?? '') ?: ('© ' . date('Y') . ' 星辰微库'),
            'logo'                => '/static/pc/images/logo.png',
            'site_intro'          => '知识付费素材变现平台，图文 / 视频 / 音频 / 文档 / 网盘一站式交付',
            'site_qrcode'         => '/static/pc/images/mp-login-qrcode.png',
            'search_background'   => '/static/pc/images/bg.jpg',
            'search_title'        => '发现更好的素材',
            'search_tips'         => '输入关键词，找到你需要的素材',
            'cat_background'      => '/static/pc/images/bg.jpg',
            'default_sucai_cover' => '/static/pc/images/sucai_cover.png',
            'default_headimg'     => '/static/pc/images/default_headimg.png',
        ];

        // 数据库里若配置了同名字段，覆盖默认值
        foreach (['site_title', 'copyright', 'logo', 'site_intro', 'site_qrcode',
                  'search_background', 'search_title', 'search_tips', 'cat_background'] as $key) {
            if (!empty($rows[$key])) {
                $base[$key] = $rows[$key];
            }
        }

        config($base, 'base_config');
        $this->site = array_merge($rows, $base);
    }

    protected function conf($name, $default = '')
    {
        return $this->site[$name] ?? $default;
    }

    // ----------------------------------------------------------------
    // 公共模板变量
    // ----------------------------------------------------------------

    protected function assignCommon()
    {
        // 接口/资源基域名：优先配置 my.api_base_domain，未配置时保持原行为（当前请求域名）
        $baseDomain = trim((string) config('my.api_base_domain', ''));
        if ($baseDomain === '') {
            $baseDomain = $this->request->domain();
        }

        View::assign([
            'title'              => $this->conf('site_title'),
            'seo_keyword'        => $this->conf('site_title'),
            'seo_desc'           => $this->conf('site_intro'),
            'copyright'          => $this->conf('copyright'),
            'web_prefix'         => $this->webPrefix,
            'base_domain'        => $baseDomain,
            'web_domain'         => $baseDomain . $this->webPrefix,
            'app_id'             => $this->appId,
            'tenant_id'          => $this->tenantId,
            'catList'            => $this->catTree(),
            // 文章（原版 CMS 的 cd_catagory / cd_content 表本项目未建）→ 空数组占位
            'catagoryList'       => [],
            'benzhanyemian'      => $this->siteNav(),
            'jiaoxuewendang'     => [],
            'waibutuijian'       => [],
            'default_sucai_cover'=> $this->conf('default_sucai_cover'),
            // 容器视图会读取该变量的 sucai_id / sucai_video / sucai_audio / sucai_type_id
            'sucaiInfo'          => [
                'sucai_id'      => '',
                'sucai_video'   => '',
                'sucai_audio'   => '',
                'sucai_type_id' => 0,
                'sucai_images'  => [],
            ],
            // 个人中心相关（编辑器/COS 开关等）
            'tencent_cos_status' => 0,
            'default_sucai_score'=> (float) ($this->conf('sucai_score', 0)),
            'min_withdraw_money' => (float) ($this->conf('min_withdraw_money', 3)),
            'author_income_intro'=> '',
            'spread_income_intro'=> '',
            'author_protocol'    => '',
            'spread_protocol'    => '',
            // 提现配置（个人中心）
            'withdraw_type'      => 1,
            'withdraw_rate'      => (float) ($this->conf('withdraw_rate', 0.05)),
            'withdraw_explain'   => '提现按平台规则收取手续费，审核通过后 1-3 个工作日到账',
        ]);
    }

    /** 本站页面导航（页脚 / 站点地图复用） */
    protected function siteNav()
    {
        $p = $this->webPrefix;
        return [
            ['title' => '网站首页', 'jumpurl' => $p . '/', 'description' => '平台首页'],
            ['title' => '全部分类', 'jumpurl' => $p . '/cat_index', 'description' => '素材分类导航'],
            ['title' => '全部专题', 'jumpurl' => $p . '/topic_index', 'description' => '精选素材专题'],
            ['title' => '会员套餐', 'jumpurl' => $p . '/vip', 'description' => '开通会员，畅享全部素材'],
            ['title' => '个人中心', 'jumpurl' => $p . '/usercenter', 'description' => '我的作品与收益'],
            ['title' => '网站地图', 'jumpurl' => $p . '/sitemap', 'description' => '站点功能导航'],
        ];
    }

    protected function setTitle($title, $desc = null, $keywords = null)
    {
        View::assign([
            'title'       => $title ?: $this->conf('site_title'),
            'seo_desc'    => $desc === null ? $this->conf('site_intro') : $desc,
            'seo_keyword' => $keywords === null ? ($title ?: $this->conf('site_title')) : $keywords,
        ]);
    }

    // ----------------------------------------------------------------
    // 分类
    // ----------------------------------------------------------------

    /** 全部启用分类（原版字段名） */
    protected function catListFlat()
    {
        $rows = $this->db('sucai_cat')
            ->where('status', 1)
            ->where('tenant_id', $this->tenantId)
            ->order('sort asc, sucai_cat_id asc')
            ->select()
            ->toArray();

        $counts = $this->db('sucai')
            ->where('sucai_status', 1)
            ->where('tenant_id', $this->tenantId)
            ->group('sucai_cat_id')
            ->column('count(*)', 'sucai_cat_id');

        $list = [];
        foreach ($rows as $row) {
            $list[] = [
                'sucai_cat_id'     => (int) $row['sucai_cat_id'],
                'pid'              => (int) $row['pid'],
                'sucai_cat_name'   => $row['name'],
                'sucai_cat_cover'  => !empty($row['cover']) ? $row['cover'] : '/static/pc/images/sucai_cover.png',
                'sucai_cat_sort'   => (int) $row['sort'],
                'sucai_cat_status' => (int) $row['status'],
                'is_suggest'       => (int) $row['is_suggest'],
                'sucai_count'      => (int) ($counts[$row['sucai_cat_id']] ?? 0),
                'child'            => [],
            ];
        }

        return $list;
    }

    /** 分类树（容器导航用，最多 4 级） */
    protected function catTree()
    {
        $list = $this->catListFlat();
        $map  = [];
        foreach ($list as $item) {
            $map[$item['sucai_cat_id']] = $item;
        }

        $tree = [];
        foreach ($map as $id => $item) {
            if ($item['pid'] && isset($map[$item['pid']])) {
                $map[$item['pid']]['child'][] = &$map[$id];
            } else {
                $tree[] = &$map[$id];
            }
        }
        unset($item);

        return $tree;
    }

    /** 含自身的子孙分类 ID */
    protected function catAndChildrenIds($catId)
    {
        $catId = (int) $catId;
        if ($catId <= 0) {
            return [];
        }

        $all  = $this->catListFlat();
        $ids  = [$catId];
        $loop = true;
        while ($loop) {
            $loop = false;
            foreach ($all as $item) {
                if (in_array($item['pid'], $ids, true) && !in_array($item['sucai_cat_id'], $ids, true)) {
                    $ids[] = $item['sucai_cat_id'];
                    $loop  = true;
                }
            }
        }

        return $ids;
    }

    /** 某分类的祖先链（根 → 当前） */
    protected function catPath($catId)
    {
        $all  = [];
        foreach ($this->catListFlat() as $item) {
            $all[$item['sucai_cat_id']] = $item;
        }

        $path = [];
        $cur  = (int) $catId;
        $safe = 0;
        while ($cur && isset($all[$cur]) && $safe < 10) {
            array_unshift($path, $all[$cur]);
            $cur = (int) $all[$cur]['pid'];
            $safe++;
        }

        return $path;
    }

    // ----------------------------------------------------------------
    // 素材字段映射（现库字段 → 原版视图字段）
    // ----------------------------------------------------------------

    /**
     * 批量映射素材列表
     * 输出：原版视图字段（sucai_content / sucai_images / createtime / user / sucaicat / sucaitype）
     */
    protected function mapSucaiList(array $rows)
    {
        if (!$rows) {
            return [];
        }

        $userIds = array_values(array_unique(array_filter(array_column($rows, 'user_id'))));
        $catIds  = array_values(array_unique(array_filter(array_column($rows, 'sucai_cat_id'))));

        $users = $userIds
            ? $this->db('user')->whereIn('user_id', $userIds)->field('user_id,nickname,headimg')->select()->toArray()
            : [];
        $cats = $catIds
            ? $this->db('sucai_cat')->whereIn('sucai_cat_id', $catIds)->field('sucai_cat_id,name')->select()->toArray()
            : [];
        $types = $this->db('sucai_type')->select()->toArray();

        $userMap = array_column($users, null, 'user_id');
        $catMap  = array_column($cats, 'name', 'sucai_cat_id');
        // 现库字段为 sucai_type_name，兼容旧结构的 name
        $typeMap = [];
        foreach ($types as $type) {
            $typeMap[$type['sucai_type_id']] = $type['sucai_type_name'] ?? ($type['name'] ?? '');
        }

        $out = [];
        foreach ($rows as $row) {
            $out[] = $this->mapSucaiRow($row, $userMap, $catMap, $typeMap);
        }

        return $out;
    }

    /** 单条素材映射 */
    protected function mapSucai(array $row)
    {
        if (!$row) {
            return [];
        }

        $user = $this->db('user')->where('user_id', $row['user_id'])->field('user_id,nickname,headimg')->find() ?: [];
        $cat  = $this->db('sucai_cat')->where('sucai_cat_id', $row['sucai_cat_id'])->field('sucai_cat_id,name')->find() ?: [];
        $type = $this->db('sucai_type')->where('sucai_type_id', $row['sucai_type_id'])->find() ?: [];

        $userMap = $row['user_id'] ? [$row['user_id'] => $user] : [];
        $catMap  = $row['sucai_cat_id'] ? [$row['sucai_cat_id'] => ($cat['name'] ?? '')] : [];
        $typeMap = $row['sucai_type_id'] ? [$row['sucai_type_id'] => ($type['sucai_type_name'] ?? ($type['name'] ?? ''))] : [];

        return $this->mapSucaiRow($row, $userMap, $catMap, $typeMap);
    }

    protected function mapSucaiRow(array $row, array $userMap, array $catMap, array $typeMap)
    {
        $headimg = $userMap[$row['user_id']]['headimg'] ?? '';

        $images = $this->normalizeImages($row['sucai_images'] ?? '');

        $content = trim((string) ($row['sucai_content'] ?? ''));
        if ($content === '') {
            $content = (string) ($row['title'] ?? '');
        }

        $doc = (string) ($row['sucai_doc'] ?? '');

        return [
            'sucai_id'           => (int) $row['sucai_id'],
            'user_id'            => (int) $row['user_id'],
            'sucai_cat_id'       => (int) $row['sucai_cat_id'],
            'sucai_type_id'      => (int) $row['sucai_type_id'],
            'title'              => (string) ($row['title'] ?? ''),
            'sucai_content'      => $content,
            'sucai_images'       => $images,
            'sucai_video'        => (string) ($row['sucai_video'] ?? ''),
            'sucai_audio'        => (string) ($row['sucai_audio'] ?? ''),
            'sucai_doc'          => $doc,
            'sucai_doc_title'    => $doc !== '' ? basename($doc) : '',
            'sucai_doc_icon'     => '/static/pc/images/fenlei.png',
            'sucai_pan'          => (string) ($row['sucai_pan'] ?? ''),
            'sucai_pan_code'     => (string) ($row['sucai_pan_code'] ?? ''),
            'free_content'       => (string) ($row['free_content'] ?? ''),
            'pay_content'        => (string) ($row['pay_content'] ?? ''),
            'trial_doc'          => (string) ($row['trial_doc'] ?? ''),
            'trial_doc_page'     => (int) ($row['trial_doc_page'] ?? 0),
            'audio_free_second'  => (int) ($row['audio_free_second'] ?? 0),
            'video_free_second'  => (int) ($row['video_free_second'] ?? 0),
            'sucai_price'        => $this->money($row['sucai_price'] ?? 0),
            'sucai_virtual_price'=> $this->money($row['sucai_virtual_price'] ?? 0),
            'sucai_score'        => $this->money($row['sucai_score'] ?? 0),
            'bonus_score'        => (int) ($row['bonus_score'] ?? 0),
            'is_open_video'      => (int) ($row['is_open_video'] ?? 0),
            'is_open_invite'     => (int) ($row['is_open_invite'] ?? 0),
            'invite_num'         => (int) ($row['invite_num'] ?? 0),
            'is_vip_unlock_open' => (int) ($row['is_vip_unlock_open'] ?? 0),
            'vip_id'             => (int) ($row['vip_id'] ?? 0),
            'view_count'         => (int) ($row['view_count'] ?? 0),
            'download_count'     => (int) ($row['download_count'] ?? 0),
            'share_count'        => (int) ($row['share_count'] ?? 0),
            'is_top'             => (int) ($row['is_top'] ?? 0),
            'is_suggest'         => (int) ($row['is_suggest'] ?? 0),
            'sucai_status'       => (int) ($row['sucai_status'] ?? 1),
            'sucai_keyword'      => (string) ($row['sucai_keyword'] ?? ''),
            'createtime'         => (int) ($row['create_time'] ?? 0),
            'updatetime'         => (int) ($row['update_time'] ?? 0),
            'user'               => [
                'user_id'  => (int) ($row['user_id'] ?? 0),
                'nickname' => $userMap[$row['user_id']]['nickname'] ?? '未知',
                'headimg'  => $headimg ?: $this->conf('default_headimg'),
            ],
            'sucaicat'           => [
                'sucai_cat_id'   => (int) $row['sucai_cat_id'],
                'sucai_cat_name' => ($catMap[$row['sucai_cat_id']] ?? '') ?: '未分类',
            ],
            'sucaitype'          => [
                'sucai_type_id'   => (int) $row['sucai_type_id'],
                'sucai_type_name' => ($typeMap[$row['sucai_type_id']] ?? '') ?: '素材',
            ],
        ];
    }

    /** 图片字段标准化：[{url,name}] */
    protected function normalizeImages($raw)
    {
        if (is_array($raw)) {
            $items = $raw;
        } else {
            $raw   = trim((string) $raw);
            $items = $raw === '' ? [] : (json_decode($raw, true) ?: []);
            if (!is_array($items)) {
                $items = [];
            }
        }

        $out = [];
        foreach ($items as $item) {
            if (is_string($item) && $item !== '') {
                $out[] = ['url' => $item, 'name' => basename($item)];
            } elseif (is_array($item)) {
                $url = $item['url'] ?? ($item['path'] ?? '');
                if ($url !== '') {
                    $out[] = ['url' => $url, 'name' => $item['name'] ?? basename($url)];
                }
            }
        }

        return $out;
    }

    /** 金额格式化（decimal → 两位小数字符串） */
    protected function money($value)
    {
        return number_format((float) $value, 2, '.', '');
    }

    // ----------------------------------------------------------------
    // 素材查询
    // ----------------------------------------------------------------

    /**
     * 素材分页查询
     * @param array $filter sucai_cat_id / sucai_type_id / keyword / is_top / is_suggest / user_id / order
     * @return array [list, total]
     */
    protected function sucaiPage(array $filter, $page = 1, $limit = 12)
    {
        $page  = max(1, (int) $page);
        $limit = min(50, max(1, (int) $limit));

        $query = $this->db('sucai')
            ->where('sucai_status', 1)
            ->where('tenant_id', $this->tenantId);

        if (!empty($filter['user_id'])) {
            $query->where('user_id', (int) $filter['user_id']);
        }

        if (!empty($filter['sucai_cat_id'])) {
            $ids = $this->catAndChildrenIds((int) $filter['sucai_cat_id']);
            $query->whereIn('sucai_cat_id', $ids ?: [0]);
        }

        if (!empty($filter['sucai_type_id'])) {
            $query->where('sucai_type_id', (int) $filter['sucai_type_id']);
        }

        if (isset($filter['is_top'])) {
            $query->where('is_top', (int) $filter['is_top']);
        }

        if (isset($filter['is_suggest'])) {
            $query->where('is_suggest', (int) $filter['is_suggest']);
        }

        if (!empty($filter['keyword'])) {
            $keyword = trim((string) $filter['keyword']);
            $query->where(function ($q) use ($keyword) {
                $q->whereLike('title', '%' . $keyword . '%')
                    ->whereOr('sucai_content', 'like', '%' . $keyword . '%')
                    ->whereOr('sucai_keyword', 'like', '%' . $keyword . '%');
            });
        }

        $total = (clone $query)->count();
        $list  = $query->order($this->sucaiOrder($filter['order'] ?? ''))
            ->page($page, $limit)
            ->select()
            ->toArray();

        return [$this->mapSucaiList($list), (int) $total];
    }

    protected function sucaiOrder($order)
    {
        switch ($order) {
            case 'hot':
                return 'view_count desc, sucai_id desc';
            case 'price_asc':
                return 'sucai_price asc, sucai_id desc';
            case 'price_desc':
                return 'sucai_price desc, sucai_id desc';
            case 'new':
            default:
                return 'is_top desc, sucai_id desc';
        }
    }

    /** 排序选项卡（视图 orderList） */
    protected function orderList()
    {
        return [
            ['type' => 'new', 'name' => '最新', 'icon' => 'el-icon-time'],
            ['type' => 'hot', 'name' => '最热', 'icon' => 'el-icon-view'],
            ['type' => 'price_asc', 'name' => '价格升序', 'icon' => 'el-icon-top'],
            ['type' => 'price_desc', 'name' => '价格降序', 'icon' => 'el-icon-bottom'],
        ];
    }

    // ----------------------------------------------------------------
    // 会员
    // ----------------------------------------------------------------

    /** 会员套餐（原版字段名） */
    protected function vipList()
    {
        $rows = $this->db('vip')
            ->where('status', 1)
            ->where('tenant_id', $this->tenantId)
            ->order('sort asc, vip_id asc')
            ->select()
            ->toArray();

        $list = [];
        foreach ($rows as $row) {
            $list[] = [
                'vip_id'            => (int) $row['vip_id'],
                'vip_name'          => $row['name'],
                'vip_level'         => (int) $row['level'],
                'validity_day'      => (int) $row['days'],
                'vip_price'         => $this->money($row['price']),
                'free_times'        => (int) $row['free_times'],
                'first_distr_rate'  => (float) $row['first_distr_rate'],
                'second_distr_rate' => (float) $row['second_distr_rate'],
                'pay_rate'          => (float) $row['pay_rate'],
                'bonus_score'       => (int) $row['bonus_score'],
                'vip_intro'         => '',
                'vip_icon'          => '',
            ];
        }

        return $list;
    }

    // ----------------------------------------------------------------
    // 当前登录用户（Web 端 session）
    // ----------------------------------------------------------------

    protected function currentUser()
    {
        $userinfo = session('userinfo');
        if (empty($userinfo['user_id'])) {
            return null;
        }

        $user = $this->db('user')->where('user_id', (int) $userinfo['user_id'])->find();
        if (!$user || (int) $user['status'] !== 1) {
            session('userinfo', null);
            return null;
        }

        return $this->formatUser($user);
    }

    protected function formatUser(array $user)
    {
        $vip = [];
        if ((int) $user['vip_id'] > 0) {
            $vip = $this->db('vip')->where('vip_id', $user['vip_id'])->find() ?: [];
        }

        return [
            'user_id'       => (int) $user['user_id'],
            'openid'        => $user['openid'],
            'nickname'      => $user['nickname'] ?: ('用户' . $user['user_id']),
            'headimg'       => $user['headimg'] ?: $this->conf('default_headimg'),
            'username'      => $user['username'],
            'mobilephone'   => $user['mobilephone'],
            'realname'      => $user['realname'],
            'wechat'        => $user['wechat'],
            'alipay_account'=> $user['alipay_account'],
            'alipay_qrcode' => $user['alipay_qrcode'],
            'vip_id'        => (int) $user['vip_id'],
            'vip'           => $vip ? [
                'vip_id'     => (int) $vip['vip_id'],
                'vip_name'   => $vip['name'],
                'vip_price'  => $this->money($vip['price']),
            ] : [],
            'expiretime'    => (int) $user['expiretime'],
            'user_score'    => (float) $user['user_score'],
            'money'         => (float) $user['money'],
            'is_spread'     => (int) $user['is_spread'],
            'is_author'     => (int) $user['is_author'],
            'user_sign'     => $user['user_sign'],
            'user_background' => $user['user_background'],
        ];
    }

    // ----------------------------------------------------------------
    // 解锁判定（Web 端轻量版，权益细则以 api AccessService 为准）
    // ----------------------------------------------------------------

    protected function isUnlocked($sucaiId, $uid = 0)
    {
        $sucaiId = (int) $sucaiId;
        if ($sucaiId <= 0) {
            return false;
        }

        $sucai = $this->db('sucai')->where('sucai_id', $sucaiId)->find();
        if (!$sucai) {
            return false;
        }

        $free = (float) $sucai['sucai_price'] <= 0
            && (float) $sucai['sucai_score'] <= 0
            && (int) $sucai['is_open_video'] === 0
            && (int) $sucai['is_open_invite'] === 0
            && (int) $sucai['vip_id'] === 0;
        if ($free) {
            return true;
        }

        if ($uid <= 0) {
            return false;
        }

        if ((int) $sucai['user_id'] === (int) $uid) {
            return true;
        }

        // 付费 / 积分订单
        $paid = $this->db('sucai_order')
            ->where('user_id', $uid)
            ->where('sucai_id', $sucaiId)
            ->where('pay_status', 1)
            ->count();
        if ($paid > 0) {
            return true;
        }

        $scorePaid = $this->db('score_order')
            ->where('user_id', $uid)
            ->where('sucai_id', $sucaiId)
            ->count();
        if ($scorePaid > 0) {
            return true;
        }

        // 专题购买
        $topicIds = $this->db('topic_sucai')->where('sucai_id', $sucaiId)->column('sucai_topic_id');
        if ($topicIds) {
            $topicPaid = $this->db('topic_order')
                ->where('user_id', $uid)
                ->whereIn('sucai_topic_id', $topicIds)
                ->where('pay_status', 1)
                ->count();
            if ($topicPaid > 0) {
                return true;
            }
        }

        // 会员专属
        if ((int) $sucai['vip_id'] > 0) {
            $user = $this->db('user')->where('user_id', $uid)->field('vip_id,expiretime')->find();
            if ($user && (int) $user['vip_id'] === (int) $sucai['vip_id']
                && (int) $user['expiretime'] > time()) {
                return true;
            }
        }

        return false;
    }

    // ----------------------------------------------------------------
    // 工具
    // ----------------------------------------------------------------

    protected function jsonOk($data = [], $msg = 'ok')
    {
        return json(['status' => 200, 'msg' => $msg, 'data' => $data]);
    }

    protected function jsonFail($msg = '请求失败', $status = 201, $data = [])
    {
        return json(['status' => $status, 'msg' => $msg, 'data' => $data]);
    }

    protected function post($name, $default = '')
    {
        return $this->request->param($name, $default);
    }

    /** 分页返回结构（与原 api 一致：{data:{data,total,page,limit}}） */
    protected function pageData(array $list, $total, $page, $limit)
    {
        return [
            'data'  => $list,
            'total' => (int) $total,
            'page'  => (int) $page,
            'limit' => (int) $limit,
        ];
    }
}
