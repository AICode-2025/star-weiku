<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 素材专题（后台）
 */
class SucaiTopic extends AdminCrud
{
    protected $table = 'sucai_topic';
    protected $pk = 'sucai_topic_id';
    protected $searchFields = ['sucai_topic_status', 'is_suggest'];
    protected $likeFields = ['sucai_topic_title'];
    protected $defaultOrder = 'sort asc, sucai_topic_id desc';
    protected $fieldMap = [
        'sucai_topic_title'  => 'title',
        'sucai_topic_cover'  => 'cover',
        'sucai_topic_price'  => 'price',
        'sucai_topic_score'  => 'sucai_score',
        'sucai_topic_status' => 'status',
        'sucai_topic_sort'   => 'sort',
        'createtime'         => 'create_time',
    ];
    protected $exportTitles = [
        'sucai_topic_id'     => '编号',
        'sucai_topic_title'  => '标题',
        'sucai_topic_price'  => '价格',
        'sucai_topic_score'  => '解锁积分',
        'sucai_topic_status' => '状态',
        'createtime'         => '创建时间',
    ];

    /** 一键上下架 */
    public function batchUpAndDown()
    {
        $ids = (string) $this->request->param('sucai_topic_id', '');
        if ($ids === '') {
            throw new ValidateException('请选择数据');
        }

        $status = (int) $this->request->param('sucai_topic_status', 1);

        Db::name('sucai_topic')->where('app_id', AppContext::id())->whereIn('sucai_topic_id', explode(',', $ids))
            ->update(['status' => $status]);

        return json(['status' => 200, 'msg' => '操作成功']);
    }
}
