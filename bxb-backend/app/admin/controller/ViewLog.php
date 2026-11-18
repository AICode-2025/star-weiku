<?php

namespace app\admin\controller;

use think\facade\Db;

/**
 * 浏览记录（后台）
 */
class ViewLog extends AdminCrud
{
    protected $table = 'view_log';
    protected $pk = 'view_log_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,s.sucai_content';
    protected $searchFields = ['user_id', 'sucai_id'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.view_log_id desc';
    protected $fieldMap = [
        'view_ip'    => 'ip',
        'createtime' => 'create_time',
    ];
    protected $exportTitles = [
        'view_log_id' => '编号',
        'nickname'    => '用户',
        'sucai_content' => '浏览素材',
        'view_ip'     => 'IP',
        'createtime'  => '时间',
    ];

    protected function baseQuery()
    {
        return Db::name('view_log')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);
    }

    protected function indexData(): array
    {
        $res = parent::indexData();

        foreach ($res['data']['data'] as &$row) {
            $row['view_page']  = $row['sucai_content'] ?? '';
            $row['view_agent'] = $row['useragent'] ?? '';
        }
        unset($row);

        return $res;
    }
}
