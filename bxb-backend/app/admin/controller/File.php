<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 文件库（后台）
 *
 * 说明：当前 cd_file 仅保留 file_id/filepath/hash/create_time，
 * 原版的 filename / file_cat_id 字段缺失，分类筛选与移动以兼容方式降级处理，
 * 详见 docs/shared/PENDING.md。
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

    /** 文件列表（按分组过滤时降级为全量） */
    public function fileList()
    {
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(200, max(1, (int) $this->request->param('limit', 20)));

        $total = Db::name('file')->where('app_id', AppContext::id())->count();
        $rows  = Db::name('file')->where('app_id', AppContext::id())->order('file_id desc')->page($page, $limit)->select()->toArray();

        foreach ($rows as &$row) {
            $row['filepath'] = $row['filepath'] ?? '';
            $row['filename'] = $row['filename'] ?? basename((string) $row['filepath']);
            $row['createtime'] = $row['create_time'] ?? 0;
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

        $id = Db::name('file')->insertGetId([
            'app_id'      => AppContext::id(),
            'filepath'    => $filepath,
            'hash'        => md5($filepath),
            'create_time' => time(),
        ]);

        return json(['status' => 200, 'msg' => '添加成功', 'data' => ['file_id' => $id]]);
    }

    /** 移动文件到分组（当前表无分类字段，返回提示） */
    public function moveFile()
    {
        return json([
            'status' => 200,
            'msg'    => '当前文件表未启用分组字段（已记录到 PENDING）',
        ]);
    }
}
