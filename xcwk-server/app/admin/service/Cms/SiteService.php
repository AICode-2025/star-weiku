<?php

namespace app\admin\service\Cms;

use think\facade\Db;

/**
 * CMS 站点服务
 *
 * 背景：Cms\DoHtml 与 extend\taglib\FragmentTag 原本依赖 app\index\facade\Cat
 *       与 app\index\service\BaseService，但本仓已不存在 app\index 应用
 *       （app 目录只有 admin / api），任何一次静态页生成都会因类不存在而致命错误。
 *
 * 本类把这些「站点侧」能力收敛到后台命名空间内，只依赖 cd_catagory / cd_content
 * 与站点配置，不改动数据契约：
 *   getSubClassId($classId)                     当前栏目 + 全部下级栏目 id（逗号串）
 *   getTopBigInfo($classId)                     最上级栏目行（class_id / class_name）
 *   getPosition($classId)                       栏目所属推荐位内容（沿用 cd_content.position）
 *   getMedia($title,$keyword,$description)      SEO 三要素（标题/关键词/描述）
 *   shownext($contentId,$classId)              同栏目上一篇 / 下一篇
 *
 * 说明：老包实现为 SourceGuardian 密文，无法逐行对齐；这里按 cd_content /
 *       cd_catagory 现有字段给出等价语义。静态页模板（app/index/view/<主题>）
 *       尚未建设，生成时会在 DoHtml 内给出明确提示，而不是抛出未捕获异常。
 */
class SiteService
{
    /** 当前栏目 + 所有下级栏目 id，逗号分隔（含自身） */
    public static function getSubClassId($classId): string
    {
        $classId = (int) $classId;
        if ($classId <= 0) {
            return '';
        }

        $ids  = [$classId];
        $rows = Db::name('catagory')->field('class_id,pid')->select()->toArray();

        // 广度优先收集子孙栏目，避免递归受深层栏目影响
        $queue = [$classId];
        while ($queue) {
            $current = array_shift($queue);
            foreach ($rows as $row) {
                if ((int) $row['pid'] === (int) $current && !in_array((int) $row['class_id'], $ids, true)) {
                    $ids[]   = (int) $row['class_id'];
                    $queue[] = (int) $row['class_id'];
                }
            }
        }

        return implode(',', $ids);
    }

    /** 最上级栏目（沿 pid 一直往上，返回该行） */
    public static function getTopBigInfo($classId): array
    {
        $row = Db::name('catagory')->where('class_id', (int) $classId)->find();
        if (empty($row)) {
            return [];
        }

        $guard = 0;
        while (!empty($row['pid']) && $guard++ < 10) {
            $parent = Db::name('catagory')->where('class_id', (int) $row['pid'])->find();
            if (empty($parent)) {
                break;
            }
            $row = $parent;
        }

        return $row;
    }

    /**
     * 栏目下的推荐位内容
     * 沿用 cd_content.position（逗号分隔的 position_id）与 cd_position 定义。
     *
     * 每行额外补两个模板可直接用的键：
     *   url       跳转地址（优先 jumpurl，否则按静态规则拼 /filepath/content_id.html）
     *   class_name 所属栏目名（跨栏目推荐位时用于标注来源）
     */
    public static function getPosition($classId, int $limit = 4): array
    {
        $ids = self::getSubClassId($classId);
        if ($ids === '') {
            return [];
        }

        $positions = Db::name('position')->field('position_id,title')->order('sortid asc,position_id asc')->select()->toArray();
        if (empty($positions)) {
            return [];
        }

        $list = Db::name('content')->alias('a')
            ->join('catagory b', 'a.class_id=b.class_id')
            ->where('a.class_id', 'in', explode(',', $ids))
            ->where('a.status', 1)
            ->field('a.content_id,a.title,a.pic,a.jumpurl,a.class_id,a.position,a.sortid,b.filepath,b.class_name')
            ->order('a.sortid desc,a.content_id desc')
            ->select()->toArray();

        $result = [];
        foreach ($positions as $pos) {
            $items = [];
            foreach ($list as $row) {
                $rowPos = array_filter(array_map('trim', explode(',', (string) $row['position'])));
                if ((string) $row['position'] !== '' && in_array((string) $pos['position_id'], $rowPos, true)) {
                    $row['url'] = !empty($row['jumpurl'])
                        ? (string) $row['jumpurl']
                        : '/' . trim((string) $row['filepath'], '/') . '/' . $row['content_id'] . '.html';
                    $items[] = $row;
                }
            }
            // data 为空的分组直接不返回，模板无需再判断；每档最多 $limit 条，避免静态页被推荐位占满
            if (!empty($items)) {
                $items = array_slice($items, 0, max(1, $limit));
                $result[] = ['position_id' => (int) $pos['position_id'], 'title' => (string) $pos['title'], 'data' => $items];
            }
        }

        return $result;
    }

    /** SEO 三要素：优先用内容自身值，缺省回落到站点配置
     *  注意：数据库里 keyword/description 允许为 NULL，因此这里不做 string 类型约束，
     *        统一在方法内强转，避免 null 触发 TypeError。
     */
    public static function getMedia($title = '', $keyword = '', $description = ''): array
    {
        $title       = (string) $title;
        $keyword     = (string) $keyword;
        $description = (string) $description;
        $siteTitle   = (string) self::configValue('site_title', '');
        $copyright   = (string) self::configValue('copyright', '');

        return [
            'site_title'  => $siteTitle,
            'title'       => $title !== '' ? $title . ($siteTitle !== '' ? ' - ' . $siteTitle : '') : $siteTitle,
            'keyword'     => $keyword,
            'description' => $description,
            'copyright'   => $copyright,
        ];
    }

    /** 同栏目上一篇 / 下一篇（按 content_id 相邻） */
    public static function shownext(int $contentId, int $classId = 0): array
    {
        $where = function ($query) use ($classId) {
            if ($classId > 0) {
                $query->where('class_id', $classId);
            }
            $query->where('status', 1);
        };

        $prev = Db::name('content')->where($where)->where('content_id', '<', $contentId)
            ->field('content_id,title')->order('content_id desc')->find();
        $next = Db::name('content')->where($where)->where('content_id', '>', $contentId)
            ->field('content_id,title')->order('content_id asc')->find();

        return [
            'prev' => $prev ?: [],
            'next' => $next ?: [],
        ];
    }

    /** 读站点配置（cd_config 单键），缺失或异常时返回默认值 */
    public static function configValue(string $name, $default = '')
    {
        try {
            $row = Db::name('config')->where('name', $name)->find();
            return $row ? (string) $row['data'] : $default;
        } catch (\Throwable $e) {
            return $default;
        }
    }
}
