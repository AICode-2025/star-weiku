<?php

namespace app\admin\controller;

use think\facade\Db;
use think\exception\ValidateException;

/**
 * 创作者申请（后台）
 */
class AuthorApply extends AdminCrud
{
    protected $table = 'author_apply';
    protected $pk = 'author_apply_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,u.headimg';
    protected $searchFields = ['author_apply_status'];
    protected $likeFields = ['mobilephone'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.author_apply_id desc';
    protected $fieldMap = [
        'author_apply_status' => 'status',
        'createtime'          => 'create_time',
    ];
    protected $exportTitles = [
        'author_apply_id'     => '编号',
        'nickname'            => '用户',
        'realname'            => '真实姓名',
        'mobilephone'         => '手机号',
        'wechat'              => '微信',
        'author_apply_status' => '审核状态',
        'createtime'          => '申请时间',
    ];

    protected function baseQuery()
    {
        return Db::name('author_apply')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->field($this->listFields);
    }

    public function verify()
    {
        return $this->setVerify();
    }

    public function batchVerify()
    {
        return $this->setVerify();
    }

    protected function setVerify()
    {
        $ids    = (string) $this->request->param('author_apply_id', '');
        $status = (int) $this->request->param('author_apply_status', $this->request->param('status', 1));

        if ($ids === '') {
            throw new ValidateException('请选择数据');
        }

        $rows = Db::name('author_apply')->whereIn('author_apply_id', explode(',', $ids))->select()->toArray();

        Db::name('author_apply')->whereIn('author_apply_id', explode(',', $ids))->update(['status' => $status]);

        if ($status === 1) {
            $userIds = array_column($rows, 'user_id');
            if ($userIds) {
                Db::name('user')->whereIn('user_id', $userIds)->update(['is_author' => 1, 'is_author_verify' => 1]);
            }
        }

        return json(['status' => 200, 'msg' => '操作成功']);
    }
}
