<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 任务记录（激励视频 / 邀请助力）
 */
class TaskRecord extends AdminCrud
{
    protected $table = 'task_record';
    protected $pk = 'task_record_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,s.sucai_content';
    protected $searchFields = ['is_finish', 'user_id', 'sucai_id'];
    protected $relationLike = [
        'nickname'      => 'u.nickname',
        'sucai_content' => 's.sucai_content',
    ];
    protected $defaultOrder = 't.task_record_id desc';
    protected $fieldMap = [
        'is_finish'   => 'status',
        'finish_time' => 'create_time',
    ];
    protected $exportTitles = [
        'task_record_id'   => '编号',
        'nickname'         => '用户',
        'sucai_content'    => '素材',
        'task_type'        => '任务类型',
        'is_finish'        => '是否完成',
        'finish_time'      => '完成时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('task_record')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    /** 任务类型 1=激励视频 2=邀请助力 */
    protected function buildWhere(): array
    {
        $where = parent::buildWhere();

        if ($this->request->param('is_finish_video', '') !== '') {
            $where[] = ['t.task_type', '=', 1];
        }
        if ($this->request->param('is_finish_invite', '') !== '') {
            $where[] = ['t.task_type', '=', 2];
        }

        return $where;
    }

    protected function indexData(): array
    {
        $res = parent::indexData();

        foreach ($res['data']['data'] as &$row) {
            $type = (int) ($row['task_type'] ?? 0);
            $row['is_finish_video']  = $type === 1 ? (int) ($row['is_finish'] ?? $row['status'] ?? 0) : 0;
            $row['is_finish_invite'] = $type === 2 ? (int) ($row['is_finish'] ?? $row['status'] ?? 0) : 0;
        }
        unset($row);

        return $res;
    }

    /** 详情（弹窗） */
    public function find()
    {
        $id = (string) $this->request->param('task_record_id', '');
        if ($id === '') {
            return json(['status' => 400, 'msg' => '缺少 task_record_id']);
        }

        $row = $this->baseQuery()->where('t.task_record_id', $id)->find();
        if (!$row) {
            return json(['status' => 400, 'msg' => '数据不存在']);
        }

        return json(['status' => 200, 'msg' => 'ok', 'data' => $this->toViewKeys([$row])[0]]);
    }

    public function findList()
    {
        return json($this->indexData());
    }
}
