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
        'view_agent' => 'user_agent',
        'createtime' => 'create_time',
    ];
    protected $exportTitles = [
        'view_log_id' => '编号',
        'nickname'    => '用户',
        'sucai_content' => '浏览素材',
        'view_page'   => '访问页面',
        'view_agent'  => '客户端',
        'view_ip'     => 'IP',
        'createtime'  => '时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('view_log')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->leftJoin('sucai s', 's.sucai_id = t.sucai_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    protected function indexData(): array
    {
        $res = parent::indexData();

        foreach ($res['data']['data'] as &$row) {
            // 页面埋点直接读真实列；素材浏览没有 view_page 时回落到素材标题
            $row['view_page']  = (string) ($row['view_page'] ?? '') !== ''
                ? $row['view_page']
                : ($row['sucai_content'] ?? '');
            // user_agent 已在 toViewKeys() 里映射成 view_agent，这里只兜底空值
            $row['view_agent'] = (string) ($row['view_agent'] ?? '');
        }
        unset($row);

        return $res;
    }
}
