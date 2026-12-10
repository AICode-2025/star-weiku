<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use think\facade\Db;

/**
 * 分润记录
 * 契约：/RebateRecord/findRebateRecordList
 */
class RebateRecord extends Common
{
    public function findRebateRecordList()
    {
        $uid    = (int) $this->request->userInfo;
        $page   = max(1, (int) $this->request->param('page', 1));
        $limit  = min(50, max(1, (int) $this->request->param('limit', 10)));
        $type   = (int) $this->request->param('rebate_type', 0);

        $query = Db::name('rebate_record')->where('user_id', $uid);
        if ($type > 0) {
            $query->where('rebate_type', $type);
        }

        $total = (clone $query)->count();
        $sum   = Db::name('rebate_record')->where('user_id', $uid)->sum('rebate_money');
        $list  = $query->order('rebate_record_id desc')->page($page, $limit)->select()->toArray();

        $user = UserModel::find($uid);

        // 原版读 totalMoney / total / data
        return $this->ok([
            'data'        => $list,
            'total'       => $total,
            'totalMoney'  => round((float) $sum, 2),
            'total_money' => round((float) $sum, 2),
            'money'       => $user ? (float) $user->money : 0,
        ]);
    }
}
