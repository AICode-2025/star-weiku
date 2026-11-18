<?php

namespace app\admin\controller;

/**
 * 操作日志（后台）
 */
class Log extends AdminCrud
{
    protected $table = 'log';
    protected $pk = 'log_id';
    protected $pkAlias = 'id';
    protected $searchFields = ['type'];
    protected $likeFields = ['username', 'url', 'ip', 'application_name'];
    protected $defaultOrder = 'log_id desc';
    protected $exportTitles = [
        'log_id'           => '编号',
        'application_name' => '应用',
        'username'         => '操作人',
        'url'              => '操作地址',
        'ip'               => 'IP',
        'type'             => '类型',
        'create_time'      => '时间',
    ];

    protected function buildWhere(): array
    {
        $where = parent::buildWhere();

        $range = $this->request->param('create_time', '');
        if (is_array($range) && count($range) === 2) {
            $start = strtotime((string) $range[0]);
            $end   = strtotime((string) $range[1]);
            if ($start && $end) {
                $where[] = ['t.create_time', 'between', [$start, $end]];
            }
        }

        return $where;
    }
}
