<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 文件库（后台）
 *
 * 说明：filename / file_cat_id 依赖 database/patch_file_fields.sql；
 * 补丁未执行时本控制器自动降级（不按分组过滤、文件名取 filepath 的 basename）。
 */
class File extends AdminCrud
{
    protected $table = 'file';
    protected $pk = 'file_id';
    protected $likeFields = ['filepath'];
    protected $defaultOrder = 'file_id desc';
    protected $fieldMap = [
        'createtime' => 'create_time',
    ];
    protected $exportTitles = [
        'file_id'   => '编号',
        'filepath'  => '文件路径',
        'createtime' => '上传时间',
    ];

    /** 文件列表（file_cat_id=0 表示全部图片；分组字段缺失时降级为全量） */
    public function fileList()
    {
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(200, max(1, (int) $this->request->param('limit', 20)));
        $catId = (int) $this->request->param('file_cat_id', 0);

        $hasCat  = $this->hasColumn('file_cat_id');
        $hasName = $this->hasColumn('filename');

        // 分两次构建查询，避免 count 与 select 共用同一 Query 实例
        $query = function () use ($catId, $hasCat) {
            $q = Db::name('file')->where('app_id', AppContext::id());
            if ($catId > 0 && $hasCat) {
                $q->where('file_cat_id', $catId);
            }

            return $q;
        };

        $total = $query()->count();
        $rows  = $query()->order('file_id desc')->page($page, $limit)->select()->toArray();

        foreach ($rows as &$row) {
            $row['filepath'] = $row['filepath'] ?? '';
            $row['filename'] = $hasName ? (string) ($row['filename'] ?? '') : basename((string) $row['filepath']);
            if ($row['filename'] === '') {
                $row['filename'] = basename((string) $row['filepath']);
            }
            $row['file_cat_id'] = $hasCat ? (int) ($row['file_cat_id'] ?? 0) : 0;
            $row['createtime']  = $row['create_time'] ?? 0;
        }
        unset($row);

        return json([
            'status' => 200,
            'msg'    => 'ok',
            'data'   => ['data' => $rows, 'total' => $total, 'page' => $page, 'limit' => $limit],
        ]);
    }

    /** 新增文件记录 */
    public function add()
    {
        $filepath = (string) $this->request->param('filepath', '');
        if ($filepath === '') {
            throw new ValidateException('缺少 filepath');
        }

        $data = [
            'app_id'      => AppContext::id(),
            'filepath'    => $filepath,
            'hash'        => md5($filepath),
            'create_time' => time(),
        ];
        // filename / file_cat_id 需先执行 database/patch_file_fields.sql；缺列时跳过
        if ($this->hasColumn('filename')) {
            $data['filename'] = basename($filepath);
        }
        if ($this->hasColumn('file_cat_id')) {
            $data['file_cat_id'] = (int) $this->request->param('file_cat_id', 0);
        }

        $id = Db::name('file')->insertGetId($data);

        return json(['status' => 200, 'msg' => '添加成功', 'data' => ['file_id' => $id]]);
    }

    /** 移动文件到分组（file_cat_id=0 为「全部图片」，不可作为目标分组） */
    public function moveFile()
    {
        $filepaths = $this->request->param('filepath/a', []);
        $filepaths = array_values(array_filter(array_map('strval', $filepaths), function ($v) {
            return $v !== '';
        }));
        if (!$filepaths) {
            throw new ValidateException('请选择要移动的文件');
        }

        if (!$this->hasColumn('file_cat_id')) {
            return json([
                'status' => 200,
                'msg'    => '当前文件表未启用分组字段（请先执行 database/patch_file_fields.sql）',
            ]);
        }

        $catId = (int) $this->request->param('file_cat_id', 0);
        $affected = Db::name('file')
            ->where('app_id', AppContext::id())
            ->whereIn('filepath', $filepaths)
            ->update(['file_cat_id' => $catId]);

        return json(['status' => 200, 'msg' => '移动成功', 'data' => ['affected' => $affected]]);
    }
}
