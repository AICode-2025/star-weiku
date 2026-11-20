<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 专题素材关联（后台，专题弹窗内使用）
 *
 * 该模块不单独出菜单，入口为 /admin/TopicSucai/index?sucai_topic_id=xx
 */
class TopicSucai extends AdminCrud
{
    protected $table = 'topic_sucai';
    protected $pk = 'topic_sucai_id';
    protected $searchFields = ['sucai_topic_id'];
    protected $defaultOrder = 'id asc';

    /** 列表：专题下的素材 */
    protected function indexData(): array
    {
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(200, max(1, (int) $this->request->param('limit', 10)));
        $topic = (int) $this->request->param('sucai_topic_id', 0);

        $query = Db::name('topic_sucai')->alias('ts')
            ->leftJoin('sucai s', 's.sucai_id = ts.sucai_id')
            ->leftJoin('sucai_type st', 'st.sucai_type_id = s.sucai_type_id')
            ->leftJoin('user u', 'u.user_id = s.user_id')
            ->where('ts.sucai_topic_id', $topic)
            ->where('ts.app_id', AppContext::id())
            ->field('ts.id as topic_sucai_id,ts.sucai_id,s.sucai_content,s.sucai_price,s.sucai_cat_id,'
                . 's.sucai_status,s.is_top,st.sucai_type_name,u.nickname as user_nickname');

        $total = Db::name('topic_sucai')->where('app_id', AppContext::id())->where('sucai_topic_id', $topic)->count();
        $rows  = $query->order('ts.id desc')->page($page, $limit)->select()->toArray();

        foreach ($rows as &$row) {
            $row['sucaitype'] = ['sucai_type_name' => $row['sucai_type_name'] ?? ''];
            $row['user']      = ['nickname' => $row['user_nickname'] ?? ''];
        }
        unset($row);

        // 列表里的分类编号需要前端用 catList 映射成名称
        $catList = Db::name('sucai_cat')
            ->where('app_id', AppContext::id())
            ->field('sucai_cat_id,name as sucai_cat_name')
            ->order('sort asc,sucai_cat_id asc')
            ->select()
            ->toArray();

        return [
            'status'  => 200,
            'msg'     => 'ok',
            'data'    => ['data' => $rows, 'total' => $total, 'page' => $page, 'limit' => $limit],
            'catList' => $catList,
        ];
    }

    /** 批量添加素材到专题 */
    public function batchAdd()
    {
        $topic = (int) $this->request->param('sucai_topic_id', 0);
        $ids   = $this->request->param('sucai_id', '');
        if ($topic <= 0 || $ids === '') {
            throw new ValidateException('参数不完整');
        }

        $appId = AppContext::id();
        if (!Db::name('sucai_topic')->where('app_id', $appId)->where('sucai_topic_id', $topic)->find()) {
            throw new ValidateException('专题不存在或不属于当前应用');
        }

        $ids = is_array($ids) ? $ids : explode(',', (string) $ids);
        $ids = Db::name('sucai')->where('app_id', $appId)->whereIn('sucai_id', $ids)->column('sucai_id');
        $exist = Db::name('topic_sucai')->where('app_id', $appId)->where('sucai_topic_id', $topic)
            ->whereIn('sucai_id', $ids)->column('sucai_id');

        $insert = [];
        foreach ($ids as $sid) {
            $sid = (int) $sid;
            if ($sid > 0 && !in_array($sid, $exist)) {
                $insert[] = ['app_id' => $appId, 'sucai_topic_id' => $topic, 'sucai_id' => $sid];
            }
        }

        if ($insert) {
            Db::name('topic_sucai')->insertAll($insert);
        }

        return json(['status' => 200, 'msg' => '添加成功']);
    }

    /** 移除专题素材（按 sucai_id 批量） */
    public function delete()
    {
        $topic = (int) $this->request->param('sucai_topic_id', 0);
        $ids   = (string) $this->request->param('sucai_id', '');

        if ($ids === '') {
            $ids = (string) $this->request->param('topic_sucai_id', '');
            if ($ids === '') {
                throw new ValidateException('请选择数据');
            }
            Db::name('topic_sucai')->where('app_id', AppContext::id())->whereIn('topic_sucai_id', explode(',', $ids))->delete();
            return json(['status' => 200, 'msg' => '删除成功']);
        }

        Db::name('topic_sucai')->where('app_id', AppContext::id())->where('sucai_topic_id', $topic)
            ->whereIn('sucai_id', explode(',', $ids))->delete();

        return json(['status' => 200, 'msg' => '删除成功']);
    }

    /** 修改（关联表无可编辑字段，保持幂等） */
    public function update()
    {
        return json(['status' => 200, 'msg' => '修改成功']);
    }

    /** 详情 */
    public function detail()
    {
        return $this->getUpdateInfo();
    }

    /** 素材下拉（select-page 组件） */
    public function getSucaiId()
    {
        $rows = Db::name('sucai')->where('app_id', AppContext::id())->field('sucai_id as val,sucai_content as `key`')
            ->order('sucai_id desc')->limit(500)->select()->toArray();

        return json(['status' => 200, 'msg' => 'ok', 'data' => $rows]);
    }
}
