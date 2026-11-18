<?php

namespace app\api\controller;

use app\api\service\AccessService;
use app\api\service\MiniConfig;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 素材接口
 * 契约：/Sucai/findList  /Sucai/find  /Sucai/getIndexSuggestSucaiList
 *       /Sucai/getMySucaiList  /Sucai/fieldCountInc
 *
 * 返回结构遵循原版小程序消费习惯（见 docs/miniprogram-接口覆盖表.md）：
 * - 列表：data.data = 数组 + data.total
 * - 详情：data 直接就是素材对象（原版是 s.sucai = res）
 * - 推荐位：data 直接就是数组（原版是 sucaiList = res）
 * - 计数：data 直接就是数字
 */
class Sucai extends Common
{
    /** 列表字段（不取大字段，详情接口单独返回全文） */
    private const LIST_FIELD = 'sucai_id,user_id,tenant_id,sucai_cat_id,sucai_type_id,title,sucai_images,'
        . 'sucai_video,sucai_audio,sucai_doc,sucai_price,sucai_virtual_price,sucai_score,vip_id,'
        . 'is_open_video,is_open_invite,invite_num,is_vip_unlock_open,view_count,download_count,share_count,'
        . 'is_top,is_suggest,audio_free_second,video_free_second,audio_download,video_download,'
        . 'trial_doc_page,create_time,update_time';

    /** 允许的排序字段 */
    private const ORDER_FIELD = ['sucai_id', 'create_time', 'update_time', 'view_count', 'download_count', 'share_count', 'sucai_price', 'sort'];

    /**
     * 素材列表
     */
    public function findList()
    {
        $page     = max(1, (int) $this->request->param('page', 1));
        $limit    = min(50, max(1, (int) $this->request->param('limit', 10)));
        $appId    = $this->appId;
        $catId    = (int) $this->request->param('sucai_cat_id', 0);
        $typeId   = (int) $this->request->param('sucai_type_id', 0);
        // 原版搜索既传 keyword 也传 sucai_content
        $keyword  = trim((string) $this->request->param('keyword', $this->request->param('sucai_content', '')));
        $userId   = (int) $this->request->param('user_id', 0);
        $order    = $this->buildOrder((string) $this->request->param('order', ''));

        $where = $this->buildWhere($appId, $catId, $typeId, $keyword);
        if ($userId > 0) {
            $where[] = ['user_id', '=', $userId];
        }

        $total = Db::name('sucai')->where($where)->count();
        $list  = Db::name('sucai')
            ->where($where)
            ->field(self::LIST_FIELD)
            ->order($order)
            ->page($page, $limit)
            ->select()
            ->toArray();

        return $this->ok([
            'data'  => $this->mapSucaiList($this->maskSucaiSecretList($list), true),
            'total' => $total,
            'page'  => $page,
            'limit' => $limit,
        ]);
    }

    /**
     * 素材详情（原版：res 直接赋给页面的 sucai 变量）
     */
    public function find()
    {
        $sucaiId = (int) $this->request->param('sucai_id', 0);
        if ($sucaiId <= 0) {
            throw new ValidateException('缺少 sucai_id');
        }

        $sucai = Db::name('sucai')->where('sucai_id', $sucaiId)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }

        $uid     = $this->optionalUid();
        $access  = AccessService::check($uid, $sucai);
        $methods = AccessService::methods($uid, $sucai);

        // 未解锁时隐藏付费内容（含付费文档 / 音视频地址）
        if (!$access['access']) {
            $sucai['pay_content']    = '';
            $sucai['sucai_pan']      = '';
            $sucai['sucai_pan_code'] = '';
            $sucai['sucai_doc']      = '';
            $sucai['sucai_video']    = '';
            $sucai['sucai_audio']    = '';
        }

        $item = $this->mapSucai($sucai);

        // 作者（原版用 sucai.user.xxx）
        $author = Db::name('user')
            ->where('user_id', $sucai['user_id'])
            ->field('user_id,nickname,headimg,user_sign,user_background,is_author')
            ->find();
        if (!$author) {
            $author = ['user_id' => 0, 'nickname' => '官方', 'headimg' => '', 'user_sign' => '', 'is_author' => 0];
        }
        $item['user']   = $author;
        $item['author'] = $author;

        $item['sucai_cat_name']  = (string) Db::name('sucai_cat')->where('sucai_cat_id', $sucai['sucai_cat_id'])->value('name');
        // 现库字段为 sucai_type_name，兼容旧结构的 name
        $typeRow = Db::name('sucai_type')->where('sucai_type_id', $sucai['sucai_type_id'])->find() ?: [];
        $item['sucai_type_name'] = (string) ($typeRow['sucai_type_name'] ?? ($typeRow['name'] ?? ''));

        // 兼容字段（web/h5 端与旧代码可能读这些键）
        $item['is_access']   = $access['access'] ? 1 : 0;
        $item['access_type'] = $access['method'];
        $item['access_tips'] = $access['reason'];
        $item['unlock_list'] = $methods;
        $item['is_fav']      = ($uid > 0 && Db::name('user_fav')
            ->where('user_id', $uid)->where('sucai_id', $sucaiId)->count() > 0) ? 1 : 0;
        $item['sucai']       = $item;

        // 浏览量 +1
        Db::name('sucai')->where('sucai_id', $sucaiId)->inc('view_count')->update();

        return $this->ok($item);
    }

    /**
     * 首页推荐（原版：data 直接是数组）
     */
    public function getIndexSuggestSucaiList()
    {
        $appId    = $this->appId;
        $limit    = min(30, max(1, (int) $this->request->param('limit', 10)));
        $type     = (int) $this->request->param('type', 0);

        $where = [
            ['sucai_status', '=', 1],
            ['app_id', '=', $appId],
        ];
        // type=1 原版为「推荐位」，取 is_suggest；否则按最新
        if ($type === 1) {
            $where[] = ['is_suggest', '=', 1];
        }

        $list = Db::name('sucai')
            ->where($where)
            ->field(self::LIST_FIELD)
            ->order('is_top desc, sucai_id desc')
            ->limit($limit)
            ->select()
            ->toArray();

        // 推荐位没配数据时退化为最新素材，避免首页空白
        if (!$list && $type === 1) {
            $where = array_values(array_filter($where, function ($w) {
                return $w[0] !== 'is_suggest';
            }));
            $list = Db::name('sucai')
                ->where($where)
                ->field(self::LIST_FIELD)
                ->order('is_top desc, sucai_id desc')
                ->limit($limit)
                ->select()
                ->toArray();
        }

        return $this->ok($this->mapSucaiList($this->maskSucaiSecretList($list), true));
    }

    /**
     * 我的作品（需登录）
     */
    public function getMySucaiList()
    {
        $uid    = (int) $this->request->userInfo;
        $page   = max(1, (int) $this->request->param('page', 1));
        $limit  = min(50, max(1, (int) $this->request->param('limit', 10)));
        $userId = (int) $this->request->param('user_id', 0) ?: $uid;
        $catId  = (int) $this->request->param('sucai_cat_id', 0);
        $order  = $this->buildOrder((string) $this->request->param('order', ''));

        $where = [['user_id', '=', $userId]];
        if ($catId > 0) {
            $catIds  = array_merge([$catId], array_map('intval', Db::name('sucai_cat')->where('pid', $catId)->column('sucai_cat_id')));
            $where[] = ['sucai_cat_id', 'in', $catIds];
        }

        $total = Db::name('sucai')->where($where)->count();
        $list  = Db::name('sucai')->where($where)
            ->field(self::LIST_FIELD)
            ->order($order)
            ->page($page, $limit)
            ->select()
            ->toArray();

        return $this->ok([
            'data'  => $this->mapSucaiList($this->maskSucaiSecretList($list), true),
            'total' => $total,
        ]);
    }

    /**
     * 字段自增（浏览量/下载量等）
     * 原版传的是 inc_field，老代码传 field，两个都兼容
     */
    public function fieldCountInc()
    {
        $sucaiId = (int) $this->request->param('sucai_id', 0);
        $field   = (string) $this->request->param('inc_field', $this->request->param('field', 'view_count'));
        $allow   = ['view_count', 'download_count', 'share_count'];

        if ($sucaiId <= 0 || !in_array($field, $allow, true)) {
            return $this->ok(0);
        }

        Db::name('sucai')->where('sucai_id', $sucaiId)->inc($field)->update();

        return $this->ok(1);
    }

    /**
     * 发布素材（创作者）
     */
    public function publishSucai()
    {
        $uid  = (int) $this->request->userInfo;
        $user = Db::name('user')->where('user_id', $uid)->find();
        if (!$user) {
            throw new ValidateException('用户不存在');
        }
        if ((int) $user['is_author'] !== 1) {
            throw new ValidateException('请先申请成为创作者');
        }

        $title = trim((string) $this->request->param('title', ''));
        if ($title === '') {
            throw new ValidateException('请填写标题');
        }

        $images = $this->request->param('sucai_images', []);
        if (!is_array($images)) {
            $images = array_filter(explode(',', (string) $images));
        }

        $typeId = (int) $this->request->param('sucai_type_id', 1);
        // 后台「创作类型」限制：未配置不限制；配置了则只允许列表内的类型
        $allowTypes = MiniConfig::idList('author_write_type');
        if ($allowTypes !== null && !in_array($typeId, $allowTypes, true)) {
            throw new ValidateException('该创作类型暂未开放');
        }

        $data = [
            'user_id'         => $uid,
            'app_id'          => $this->appId,
            'sucai_cat_id'    => (int) $this->request->param('sucai_cat_id', 0),
            'sucai_type_id'   => $typeId,
            'title'           => $title,
            'sucai_content'   => (string) $this->request->param('sucai_content', ''),
            'sucai_images'    => json_encode(array_values($images), JSON_UNESCAPED_UNICODE),
            'sucai_video'     => (string) $this->request->param('sucai_video', ''),
            'sucai_audio'     => (string) $this->request->param('sucai_audio', ''),
            'sucai_doc'       => (string) $this->request->param('sucai_doc', ''),
            'sucai_pan'       => (string) $this->request->param('sucai_pan', ''),
            'sucai_pan_code'  => (string) $this->request->param('sucai_pan_code', ''),
            'free_content'    => (string) $this->request->param('free_content', ''),
            'pay_content'     => (string) $this->request->param('pay_content', ''),
            'sucai_price'     => (float) $this->request->param('sucai_price', 0),
            'sucai_score'     => (float) $this->request->param('sucai_score', 0),
            'sucai_keyword'   => (string) $this->request->param('sucai_keyword', ''),
            'sucai_status'    => 1,
            'create_time'     => time(),
            'update_time'     => time(),
        ];

        $id = Db::name('sucai')->insertGetId($data);

        $bonus = (float) (config('my.score.publish') ?: 0);
        if ($bonus > 0) {
            \app\api\model\User::addScore($uid, $bonus, 7, '发布素材奖励', (int) $id);
        }

        return $this->ok(['sucai_id' => $id], '发布成功');
    }

    /** 作者素材列表 */
    public function getAuthorSucaiList()
    {
        $uid    = (int) $this->request->userInfo;
        $userId = (int) $this->request->param('user_id', 0) ?: $uid;
        $page   = max(1, (int) $this->request->param('page', 1));
        $limit  = min(50, max(1, (int) $this->request->param('limit', 10)));

        $where = [['user_id', '=', $userId]];
        $total = Db::name('sucai')->where($where)->count();
        $list  = Db::name('sucai')->where($where)
            ->field(self::LIST_FIELD)
            ->order('sucai_id desc')
            ->page($page, $limit)->select()->toArray();

        return $this->ok([
            'data'  => $this->mapSucaiList($this->maskSucaiSecretList($list)),
            'total' => $total,
        ]);
    }

    /** 作者素材数量（原版：data 直接是数字） */
    public function getAuthorSucaiCount()
    {
        $uid    = (int) $this->request->userInfo;
        $userId = (int) $this->request->param('user_id', 0) ?: $uid;

        return $this->ok(Db::name('sucai')->where('user_id', $userId)->count());
    }

    /** 关注的创作者发布的素材 */
    public function getSubscribeSucaiList()
    {
        $uid   = (int) $this->request->userInfo;
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 10)));

        $userIds = Db::name('subscribe')->where('subscribe_user_id', $uid)->column('user_id');
        if (!$userIds) {
            return $this->ok(['data' => [], 'total' => 0]);
        }

        $where = [['user_id', 'in', $userIds], ['sucai_status', '=', 1]];
        $total = Db::name('sucai')->where($where)->count();
        $list  = Db::name('sucai')->where($where)
            ->field(self::LIST_FIELD)
            ->order('sucai_id desc')
            ->page($page, $limit)->select()->toArray();

        return $this->ok([
            'data'  => $this->mapSucaiList($this->maskSucaiSecretList($list), true),
            'total' => $total,
        ]);
    }

    // ---------------- 内部 ----------------

    private function buildWhere(int $appId, int $catId, int $typeId, string $keyword): array
    {
        $where = [
            ['sucai_status', '=', 1],
            ['app_id', '=', $appId],
        ];

        if ($catId > 0) {
            $catIds   = array_merge([$catId], array_map('intval', Db::name('sucai_cat')->where('pid', $catId)->column('sucai_cat_id')));
            $where[]  = ['sucai_cat_id', 'in', $catIds];
        }
        if ($typeId > 0) {
            $where[] = ['sucai_type_id', '=', $typeId];
        }
        if ($keyword !== '') {
            $where[] = ['title|sucai_keyword', 'like', '%' . $keyword . '%'];
        }

        return $where;
    }

    /** 原版传 "view_count desc" 这种字符串，做白名单解析，避免注入 */
    private function buildOrder(string $order): string
    {
        $order = trim($order);
        if ($order === '') {
            return 'is_top desc, sucai_id desc';
        }

        [$field, $dir] = array_pad(preg_split('/\s+/', $order), 2, 'desc');
        $field = strtolower(trim($field));
        if (!in_array($field, self::ORDER_FIELD, true)) {
            return 'is_top desc, sucai_id desc';
        }
        $dir = strtolower(trim($dir)) === 'asc' ? 'asc' : 'desc';

        return $field . ' ' . $dir . ', sucai_id desc';
    }
}
