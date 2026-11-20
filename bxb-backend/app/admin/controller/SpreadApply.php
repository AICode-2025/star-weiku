<?php

namespace app\admin\controller;

use app\admin\service\AppContext;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 推广员申请（后台）
 */
class SpreadApply extends AdminCrud
{
    protected $table = 'spread_apply';
    protected $pk = 'spread_apply_id';
    protected $alias = 't';
    protected $listFields = 't.*,u.nickname,u.headimg';
    protected $searchFields = ['spread_apply_status'];
    protected $likeFields = ['mobilephone'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $defaultOrder = 't.spread_apply_id desc';
    protected $fieldMap = [
        'spread_apply_status' => 'status',
        'createtime'          => 'create_time',
    ];
    protected $exportTitles = [
        'spread_apply_id'     => '编号',
        'nickname'            => '用户',
        'realname'            => '真实姓名',
        'mobilephone'         => '手机号',
        'wechat'              => '微信',
        'spread_apply_status' => '审核状态',
        'createtime'          => '申请时间',
    ];

    protected function baseQuery()
    {
        $query = Db::name('spread_apply')->alias('t')
            ->leftJoin('user u', 'u.user_id = t.user_id')
            ->field($this->listFields);

        return $this->appScope($query, 't');
    }

    /** 单个审核 */
    public function verify()
    {
        return $this->setVerify();
    }

    /** 批量审核 */
    public function batchVerify()
    {
        return $this->setVerify();
    }

    protected function setVerify()
    {
        $ids    = (string) $this->request->param('spread_apply_id', '');
        $status = (int) $this->request->param('spread_apply_status', $this->request->param('status', 1));

        if ($ids === '') {
            throw new ValidateException('请选择数据');
        }

        $appId = AppContext::id();
        $rows = Db::name('spread_apply')->where('app_id', $appId)->whereIn('spread_apply_id', explode(',', $ids))->select()->toArray();

        Db::name('spread_apply')->where('app_id', $appId)->whereIn('spread_apply_id', explode(',', $ids))->update(['status' => $status]);

        // 审核通过后标记用户为推广员
        if ($status === 1) {
            $userIds = array_column($rows, 'user_id');
            if ($userIds) {
                Db::name('user')->where('app_id', $appId)->whereIn('user_id', $userIds)->update(['is_spread' => 1]);
            }
        }

        // 审核结果订阅消息（失败不影响审核结果）
        $result = $status === 1 ? '已通过' : '未通过';
        foreach ($rows as $row) {
            try {
                \app\api\service\SubscribeMessageService::verifyNotice(
                    (int) $row['user_id'],
                    '推广员申请',
                    $result,
                    $status === 1 ? '恭喜，您已成为推广员，快去分享赚佣金吧' : '很抱歉，您的推广员申请未通过审核'
                );
            } catch (\Throwable $e) {
                \think\facade\Log::warning('[审核通知] ' . $e->getMessage());
            }
        }

        return json(['status' => 200, 'msg' => '操作成功']);
    }
}
