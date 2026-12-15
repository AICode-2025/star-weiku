<?php

namespace app\admin\service\Cms;

use think\facade\Db;
use think\facade\Log;

/**
 * CMS 静态页生成服务
 *
 * 目的：把 Cms\DoHtml 里的渲染/路径/写文件逻辑收敛为可复用服务，
 *       让「内容保存」与「静态页生成」解耦——内容先落库，静态页失败只告警不回滚。
 *
 * 约定：
 *   - 列表页/详情页均写到 public/<栏目 filepath>/ 下，站点根 index.html 归 H5，永不改写（D-012）。
 *   - 写文件统一「临时文件 + rename」原子替换，避免半截 HTML 被访问。
 *   - 同栏目生成用文件锁串行，等待上限 config('my.cms.lock_wait')。
 *   - 单栏目分页数超过 config('my.cms.auto_gen_max_pages') 时降级：不写文件，只标待生成并提示手动重建。
 *   - 状态回写：列表 + 该栏目全部详情都成功才写 gen_status=1 与 gen_time；失败写 gen_status=0 + gen_error。
 */
class HtmlService
{
    /** 生成状态：已生成 */
    const GEN_DONE = 1;
    /** 生成状态：待生成 */
    const GEN_PENDING = 0;

    /**
     * 内容新增/修改/删除/上下架/排序/换栏目/推荐位变更后的同步入口
     *
     * @param array $contentIds   受影响内容 id
     * @param array $oldClassIds  变更前所属栏目（换栏目时用于清理旧目录详情 + 重建旧栏目列表）
     * @param array $opts         skip_detail=1 只重建列表；remove_detail=1 只删详情文件（下架/删除）
     * @return array ['ok'=>bool,'messages'=>string[]]
     */
    public static function syncContent(array $contentIds, array $oldClassIds = [], array $opts = []): array
    {
        try {
            return self::doSyncContent($contentIds, $oldClassIds, $opts);
        } catch (\Throwable $e) {
            // 自动生成任何异常都不回滚内容保存，只记录并提示
            Log::error('[cms-auto-gen] 同步生成异常：' . $e->getMessage());
            return ['ok' => false, 'messages' => [$e->getMessage()]];
        }
    }

    private static function doSyncContent(array $contentIds, array $oldClassIds, array $opts): array
    {
        $result = ['ok' => true, 'messages' => []];
        if (!self::autoGenOn()) {
            return $result;
        }

        $ids = self::intIds($contentIds);
        $rows = [];
        if ($ids) {
            $rows = Db::name('content')->where('content_id', 'in', $ids)->field('content_id,class_id,status')->select()->toArray();
        }
        $newClassIds = array_map('intval', array_column($rows, 'class_id'));
        $allClassIds = array_merge($newClassIds, self::intIds($oldClassIds));
        $errors = [];

        // 1) 详情页
        if (empty($opts['skip_detail'])) {
            foreach ($rows as $row) {
                $classId = (int) $row['class_id'];
                if (!empty($opts['remove_detail'])) {
                    $r = self::removeContentDetail((int) $row['content_id'], $classId);
                    if (!$r['ok']) {
                        $errors[$classId][] = $r['msg'];
                    }
                    continue;
                }
                $r = self::buildContentDetail((int) $row['content_id']);
                if (empty($r['skip']) && !$r['ok']) {
                    $errors[$classId][] = $r['msg'];
                }
            }
            // 换栏目：清掉旧目录下的同名详情，避免旧地址仍可访问
            foreach (self::intIds($oldClassIds) as $oldClassId) {
                if (in_array($oldClassId, $newClassIds, true)) {
                    continue;
                }
                foreach ($rows as $row) {
                    self::removeContentDetail((int) $row['content_id'], $oldClassId);
                }
            }
        }

        // 2) 列表页
        $skipped = [];
        foreach (array_unique($allClassIds) as $classId) {
            $r = self::buildClassList($classId);
            if (!empty($r['skip'])) {
                $skipped[$classId] = true;
                continue;
            }
            if (!$r['ok']) {
                $errors[$classId][] = $r['msg'];
            }
        }

        // 3) 状态回写（仅对真正参与生成的栏目）
        $result['messages'] = self::writeStatus($allClassIds, $errors, $skipped);
        $result['ok'] = empty($result['messages']);
        return $result;
    }

    /**
     * 内容删除后的同步入口（内容行已被删除，需在删除前取好 content_id/class_id）
     *
     * @param array $rows [['content_id'=>1,'class_id'=>2], ...]
     * @return array ['ok'=>bool,'messages'=>string[]]
     */
    public static function syncDeleted(array $rows): array
    {
        try {
            return self::doSyncDeleted($rows);
        } catch (\Throwable $e) {
            Log::error('[cms-auto-gen] 删除后同步生成异常：' . $e->getMessage());
            return ['ok' => false, 'messages' => [$e->getMessage()]];
        }
    }

    private static function doSyncDeleted(array $rows): array
    {
        $result = ['ok' => true, 'messages' => []];
        if (!self::autoGenOn()) {
            return $result;
        }
        $errors = [];
        $classIds = [];
        foreach ($rows as $row) {
            $contentId = (int) ($row['content_id'] ?? 0);
            $classId   = (int) ($row['class_id'] ?? 0);
            if ($classId > 0) {
                $classIds[] = $classId;
            }
            if ($contentId > 0 && $classId > 0) {
                $r = self::removeContentDetail($contentId, $classId);
                if (!$r['ok']) {
                    $errors[$classId][] = $r['msg'];
                }
            }
        }
        $skipped = [];
        foreach (array_unique($classIds) as $classId) {
            $r = self::buildClassList($classId);
            if (!empty($r['skip'])) {
                $skipped[$classId] = true;
                continue;
            }
            if (!$r['ok']) {
                $errors[$classId][] = $r['msg'];
            }
        }
        $result['messages'] = self::writeStatus($classIds, $errors, $skipped);
        $result['ok'] = empty($result['messages']);
        return $result;
    }

    /**
     * 生成栏目列表页（含分页）
     *
     * @param bool $force 手动重建时忽略分页阈值（后台「静态页生成」用）
     * @return array ['ok'=>bool,'msg'=>string,'skip'=>bool,'pages'=>int]
     */
    public static function buildClassList(int $classId, bool $force = false): array
    {
        $classId = (int) $classId;
        if ($classId <= 0) {
            return ['ok' => false, 'msg' => '栏目参数错误', 'skip' => true];
        }
        $info = Db::name('catagory')->where('class_id', $classId)->find();
        if (empty($info)) {
            return ['ok' => false, 'msg' => '栏目不存在（class_id=' . $classId . '）', 'skip' => true];
        }
        if (empty($info['list_tpl'])) {
            return ['ok' => true, 'msg' => '', 'skip' => true];
        }

        $lock = self::lockClass($classId);
        if (!$lock) {
            return ['ok' => false, 'msg' => '栏目「' . $info['class_name'] . '」正在生成中，请稍后重试'];
        }
        try {
            // 静态链接按 url_type=2（重写 url）生成，与 DoHtml 保持一致
            config(['url_type' => 2], 'xhadmin');

            $dir = trim((string) $info['filepath'], '/');
            if ($dir === '' && strtolower(trim((string) $info['filename'])) === 'index.html') {
                throw new \Exception('栏目「' . $info['class_name'] . '」输出路径指向站点根 index.html，该文件归 H5 所有，请把栏目目录（filepath）改为独立内容路径后重新生成');
            }
            $filepath = self::siteRoot() . $dir . '/' . $info['filename'];
            $vars = self::classVars($info);

            $totalpage = 1;
            if ((int) $info['type'] === 2) {
                $subIds = SiteService::getSubClassId($classId);
                $contentCount = Db::name('content')
                    ->where('class_id', 'in', explode(',', $subIds))
                    ->where('status', 1)
                    ->count();
                if ($contentCount > 0) {
                    $pagesize = (int) self::listPageSize($info);
                    if ($pagesize <= 0) {
                        $pagesize = 10;
                    }
                    $totalpage = (int) ceil($contentCount / $pagesize);
                }
            }

            $maxPages = (int) config('my.cms.auto_gen_max_pages', 30);
            if (!$force && $maxPages > 0 && $totalpage > $maxPages) {
                return ['ok' => false, 'msg' => '栏目「' . $info['class_name'] . '」列表共 ' . $totalpage . ' 页，超过自动生成上限 ' . $maxPages . ' 页，已标记待生成，请到「静态页生成」手动重建'];
            }

            $vars['p'] = 1;
            self::writeTemplate($filepath, $info['list_tpl'], $vars);
            for ($i = 2; $i <= $totalpage; $i++) {
                $vars['p'] = $i;
                self::writeTemplate(self::siteRoot() . $dir . '/' . $i . '/' . $info['filename'], $info['list_tpl'], $vars);
            }
            return ['ok' => true, 'msg' => '', 'pages' => $totalpage];
        } catch (\Throwable $e) {
            Log::error('[cms-auto-gen] 列表页生成失败 class_id=' . $classId . '：' . $e->getMessage());
            return ['ok' => false, 'msg' => $e->getMessage()];
        } finally {
            self::unlock($lock);
        }
    }

    /**
     * 生成单篇详情页（未上架内容会移除旧详情文件）
     *
     * @return array ['ok'=>bool,'msg'=>string,'skip'=>bool]
     */
    public static function buildContentDetail(int $contentId): array
    {
        $contentId = (int) $contentId;
        if ($contentId <= 0) {
            return ['ok' => false, 'msg' => '内容参数错误', 'skip' => true];
        }
        $val = Db::name('content')->alias('a')->join('catagory b', 'a.class_id=b.class_id')
            ->field('a.*,b.class_name,b.type,b.list_tpl,b.detail_tpl,b.jumpurl,b.module_id,b.filepath')
            ->where('a.content_id', $contentId)
            ->find();
        if (empty($val)) {
            return ['ok' => false, 'msg' => '内容不存在（content_id=' . $contentId . '）', 'skip' => true];
        }
        if ((int) $val['type'] !== 2 || empty($val['detail_tpl'])) {
            // 非列表栏目或未配置详情模板：没有静态详情页可生成，不算失败
            return ['ok' => true, 'msg' => '', 'skip' => true];
        }
        if ((int) $val['status'] !== 1) {
            $r = self::removeContentDetail($contentId, (int) $val['class_id']);
            return ['ok' => $r['ok'], 'msg' => $r['msg'], 'skip' => false];
        }

        try {
            config(['url_type' => 2], 'xhadmin');
            $vars = self::detailVars($val);
            $filepath = self::siteRoot() . trim((string) $val['filepath'], '/') . '/' . $contentId . '.html';
            self::writeTemplate($filepath, $val['detail_tpl'], $vars);
            return ['ok' => true, 'msg' => '', 'skip' => false];
        } catch (\Throwable $e) {
            Log::error('[cms-auto-gen] 详情页生成失败 content_id=' . $contentId . '：' . $e->getMessage());
            return ['ok' => false, 'msg' => $e->getMessage()];
        }
    }

    /**
     * 删除栏目目录下的详情页文件
     *
     * @return array ['ok'=>bool,'msg'=>string]
     */
    public static function removeContentDetail(int $contentId, int $classId): array
    {
        if ($contentId <= 0 || $classId <= 0) {
            return ['ok' => true, 'msg' => ''];
        }
        $class = Db::name('catagory')->where('class_id', $classId)->find();
        if (empty($class)) {
            return ['ok' => true, 'msg' => ''];
        }
        $file = self::siteRoot() . trim((string) $class['filepath'], '/') . '/' . $contentId . '.html';
        if (!is_file($file)) {
            return ['ok' => true, 'msg' => ''];
        }
        if (!@unlink($file)) {
            $msg = '旧详情文件删除失败：' . $file;
            Log::error('[cms-auto-gen] ' . $msg);
            return ['ok' => false, 'msg' => $msg];
        }
        return ['ok' => true, 'msg' => ''];
    }

    /** 标记栏目已生成（列表+详情全部成功） */
    public static function markGenerated(int $classId): void
    {
        try {
            Db::name('catagory')->where('class_id', (int) $classId)->update([
                'gen_status' => self::GEN_DONE,
                'gen_time'   => time(),
                'gen_error'  => '',
            ]);
        } catch (\Throwable $e) {
            // 状态列缺失（迁移未执行）等情况不应阻断保存，只记日志
            Log::error('[cms-auto-gen] 写生成状态失败 class_id=' . $classId . '：' . $e->getMessage());
        }
    }

    /** 标记栏目待生成并记录失败原因 */
    public static function markFailed(int $classId, string $message): void
    {
        try {
            Db::name('catagory')->where('class_id', (int) $classId)->update([
                'gen_status' => self::GEN_PENDING,
                'gen_error'  => mb_substr($message, 0, 255),
            ]);
        } catch (\Throwable $e) {
            Log::error('[cms-auto-gen] 写生成失败状态失败 class_id=' . $classId . '：' . $e->getMessage());
        }
    }

    /** 结果提示语句（后台保存响应追加，不阻塞保存） */
    public static function notice(array $result): string
    {
        if (!empty($result['ok'])) {
            return '';
        }
        $reason = implode('；', array_unique((array) ($result['messages'] ?? [])));
        return '保存成功，但静态页生成失败，已标记待生成' . ($reason !== '' ? '（原因：' . $reason . '）' : '');
    }

    // ------------------------------------------------------------------
    // 内部实现
    // ------------------------------------------------------------------

    /** 静态页落在 public/ 下（与站点根一致；不写根 index.html） */
    private static function siteRoot(): string
    {
        $root = app()->getRootPath() . 'public/';
        if (!is_dir($root)) {
            @mkdir($root, 0777, true);
        }
        return $root;
    }

    /** 主题目录（cd_config.default_themes，缺省 index） */
    private static function theme(): string
    {
        $theme = config('xhadmin.default_themes');
        return $theme ? $theme : 'index';
    }

    /** 渲染模板并原子写入目标文件 */
    private static function writeTemplate(string $filepath, string $tpl, array $vars): void
    {
        $theme = self::theme();
        $tplDir = app()->getRootPath() . 'app/index/view/' . $theme . '/';
        if (!is_dir($tplDir)) {
            throw new \Exception('未找到主题模板目录 app/index/view/' . $theme . '，请先配置主题模板后再生成静态页');
        }
        if (!is_file($tplDir . $tpl . '.html')) {
            throw new \Exception('未找到模板文件 app/index/view/' . $theme . '/' . $tpl . '.html');
        }

        $view = new \think\View(app());
        foreach ($vars as $key => $value) {
            $view->assign($key, $value);
        }
        $content = $view->fetch('index@' . $theme . '/' . $tpl);
        self::writeFile($filepath, (string) $content);
    }

    /** 临时文件 + rename 原子替换（避免访问到半截 HTML） */
    private static function writeFile(string $filepath, string $content): void
    {
        $dir = dirname($filepath);
        if (!is_dir($dir) && !@mkdir($dir, 0777, true) && !is_dir($dir)) {
            throw new \Exception('静态页目录创建失败：' . $dir);
        }
        $tmp = $filepath . '.tmp' . getmypid() . mt_rand(1000, 9999);
        if (@file_put_contents($tmp, $content) === false) {
            throw new \Exception('静态页临时文件写入失败：' . $tmp);
        }
        if (!@rename($tmp, $filepath)) {
            // Windows 下目标被占用时 rename 会失败，退化为覆盖写后再删临时文件
            if (@copy($tmp, $filepath) && @unlink($tmp)) {
                return;
            }
            @unlink($tmp);
            throw new \Exception('静态页写入失败：' . $filepath);
        }
    }

    /** 栏目级生成锁（同栏目串行，避免并发互相覆盖） */
    private static function lockClass(int $classId)
    {
        $dir = app()->getRuntimePath() . 'cms' . DIRECTORY_SEPARATOR;
        if (!is_dir($dir)) {
            @mkdir($dir, 0777, true);
        }
        $fp = @fopen($dir . 'gen_' . $classId . '.lock', 'c');
        if (!$fp) {
            return false;
        }
        $deadline = microtime(true) + (float) config('my.cms.lock_wait', 2);
        do {
            if (flock($fp, LOCK_EX | LOCK_NB)) {
                return $fp;
            }
            usleep(100000);
        } while (microtime(true) < $deadline);
        fclose($fp);
        return false;
    }

    private static function unlock($fp): void
    {
        if (is_resource($fp)) {
            flock($fp, LOCK_UN);
            fclose($fp);
        }
    }

    /** 列表页模板变量（与 DoHtml::getListContent 一致） */
    private static function classVars(array $info): array
    {
        $classId = (int) $info['class_id'];
        $position = SiteService::getPosition($classId);
        $top = SiteService::getTopBigInfo($classId);
        $topId = isset($top['class_id']) ? (int) $top['class_id'] : 0;
        $vars = [
            'media'        => SiteService::getMedia($info['class_name'], $info['keyword'], $info['description']),
            'info'         => $info,
            'class_name'   => $info['class_name'],
            'classid'      => $classId,
            'pname'        => isset($top['class_name']) ? $top['class_name'] : '',
            'pid'          => $topId,
            'position'     => $position,
            'positions'    => $position,
            'promo'        => !empty($position) ? $position[0] : [],
            'copyright_id' => (int) SiteService::configValue('copyright_frament_id', 0),
            'sub_data'     => Db::name('catagory')->where('pid', $topId)->count(),
            'p'            => 1,
        ];
        if ((int) $info['type'] === 1) {
            $vars['info'] = checkData(Db::name('content')->where('class_id', $classId)->find(), false);
        }
        return $vars;
    }

    /** 详情页模板变量（与 DoHtml::doView 一致） */
    private static function detailVars(array $val): array
    {
        $classId = (int) $val['class_id'];
        if (!empty($val['module_id'])) {
            $extendInfo = Db::name('catagory')->where('module_id', $val['module_id'])->find();
            if (!empty($extendInfo['table_name'])) {
                $extInfo = Db::name($extendInfo['table_name'])->where('content_id', $val['content_id'])->find();
                if ($extInfo) {
                    unset($extInfo['data_id'], $extInfo['content_id']);
                    $val = array_merge($val, $extInfo);
                }
            }
        }
        $top = SiteService::getTopBigInfo($classId);
        $topId = isset($top['class_id']) ? (int) $top['class_id'] : 0;

        // 推荐位：详情页排除当前这篇，否则侧栏会推荐正在读的文章
        $positions = SiteService::getPosition($classId);
        foreach ($positions as $groupKey => $group) {
            $kept = [];
            foreach ($group['data'] as $row) {
                if ((int) $row['content_id'] !== (int) $val['content_id']) {
                    $kept[] = $row;
                }
            }
            $positions[$groupKey]['data'] = $kept;
            if (empty($kept)) {
                unset($positions[$groupKey]);
            }
        }

        return [
            'media'        => SiteService::getMedia($val['title'], $val['keyword'], $val['description']),
            'classInfo'    => $val,
            'class_name'   => $val['class_name'],
            'classid'      => $classId,
            'pname'        => isset($top['class_name']) ? $top['class_name'] : '',
            'pid'          => $topId,
            'position'     => self::breadcrumb($classId),
            'positions'    => array_values($positions),
            'copyright_id' => (int) SiteService::configValue('copyright_frament_id', 0),
            'info'         => $val,
            'shownext'     => SiteService::shownext($val['content_id'], $classId),
            'sub_data'     => Db::name('catagory')->where('pid', $topId)->count(),
        ];
    }

    /** 面包屑（沿用 DoHtml::getPos 的输出格式） */
    private static function breadcrumb(int $classId): string
    {
        $info = Db::name('catagory')->where('class_id', $classId)->find();
        if (empty($info)) {
            return '';
        }
        $parentInfo = Db::name('catagory')->where('class_id', (int) $info['pid'])->find();
        $topBigInfo = $parentInfo ? Db::name('catagory')->where('class_id', (int) $parentInfo['pid'])->find() : [];

        $pos = '当前位置：<a href="' . url('@index') . '">首页</a>&nbsp;&gt;&gt;&nbsp;';
        if ($topBigInfo) {
            $pos .= '<a href="' . U($topBigInfo['class_id']) . '">' . $topBigInfo['class_name'] . '</a>&nbsp;&gt;&gt;&nbsp;<a href="' . U($parentInfo['class_id']) . '">' . $parentInfo['class_name'] . '</a>&nbsp;&gt;&gt;&nbsp;<a href="' . U($info['class_id']) . '">' . $info['class_name'] . '</a>';
        } elseif ($parentInfo) {
            $pos .= '<a href="' . U($parentInfo['class_id']) . '">' . $parentInfo['class_name'] . '</a>&nbsp;&gt;&gt;&nbsp;<a href="' . U($info['class_id']) . '">' . $info['class_name'] . '</a>';
        } else {
            $pos .= '<a href="' . U($info['class_id']) . '">' . $info['class_name'] . '</a>';
        }
        return $pos;
    }

    /** 列表分页大小：取模板 {list num='x'} */
    private static function listPageSize(array $info): int
    {
        $tpl = (string) $info['list_tpl'];
        if ($tpl === '') {
            return 0;
        }
        $file = app()->getRootPath() . 'app/index/view/' . self::theme() . '/' . $tpl . '.html';
        if (!is_file($file)) {
            return 0;
        }
        $content = file_get_contents($file);
        if ($content && preg_match_all('/\{list(.*)num=[\'\"](\d+)[\'\"](.*)\}/', $content, $res)) {
            return (int) $res[2][0];
        }
        return 0;
    }

    /** 状态回写：有错误→失败；否则→已生成；未参与生成的栏目不动 */
    private static function writeStatus(array $classIds, array $errors, array $skipped): array
    {
        $messages = [];
        foreach (array_unique(self::intIds($classIds)) as $classId) {
            if (isset($skipped[$classId])) {
                continue;
            }
            if (!empty($errors[$classId])) {
                $msg = implode('；', array_unique($errors[$classId]));
                self::markFailed($classId, $msg);
                $messages[] = $msg;
                continue;
            }
            self::markGenerated($classId);
        }
        return array_values(array_unique($messages));
    }

    private static function autoGenOn(): bool
    {
        return (bool) config('my.cms.auto_gen', true);
    }

    private static function intIds($ids): array
    {
        return array_values(array_unique(array_filter(array_map('intval', (array) $ids))));
    }
}
