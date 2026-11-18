<?php

namespace app\api\controller;

use app\api\model\User as UserModel;
use app\api\service\MiniConfig;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 积分流水 / 签到
 * 契约：/ScoreRecord/findList  /ScoreRecord/getTodayScore  /ScoreRecord/sign
 */
class ScoreRecord extends Common
{
    public function findList()
    {
        $uid   = (int) $this->request->userInfo;
        $page  = max(1, (int) $this->request->param('page', 1));
        $limit = min(50, max(1, (int) $this->request->param('limit', 10)));

        $total = Db::name('score_record')->where('user_id', $uid)->count();
        $list  = Db::name('score_record')->where('user_id', $uid)
            ->order('score_record_id desc')->page($page, $limit)->select()->toArray();

        return $this->ajaxReturn(config('my.successCode'), 'ok', [
            'data' => $list, 'total' => $total,
        ]);
    }

    /**
     * 今日积分概览
     * 原版读 todayScore / todayUnlockSucaiRecord / todaySign（驼峰）
     */
    public function getTodayScore()
    {
        $uid   = (int) $this->request->userInfo;
        $start = strtotime('today');
        $end   = strtotime('tomorrow');

        $sum    = Db::name('score_record')->where('user_id', $uid)
            ->whereBetween('create_time', [$start, $end])->sum('score');
        $isSign = Db::name('score_record')->where('user_id', $uid)->where('type', 1)
            ->whereBetween('create_time', [$start, $end])->count() > 0;
        $unlock = Db::name('sucai_order')->where('user_id', $uid)->where('pay_status', 1)
            ->whereBetween('create_time', [$start, $end])->count();

        $user = UserModel::find($uid);

        return $this->ok([
            'todayScore'             => (int) $sum,
            'todayUnlockSucaiRecord' => $unlock,
            'todaySign'              => $isSign ? 1 : 0,
            'userScore'              => $user ? (float) $user->user_score : 0,
            // 兼容下划线命名
            'today_score'            => (int) $sum,
            'is_sign'                => $isSign ? 1 : 0,
            'sign_score'             => $this->signScore(),
            'is_sign_video'          => MiniConfig::flag('is_sign_video') ? 1 : 0,
            'user_score'             => $user ? (float) $user->user_score : 0,
        ]);
    }

    public function sign()
    {
        $uid   = (int) $this->request->userInfo;
        $start = strtotime('today');
        $end   = strtotime('tomorrow');

        $signed = Db::name('score_record')->where('user_id', $uid)->where('type', 1)
            ->whereBetween('create_time', [$start, $end])->count();
        if ($signed > 0) {
            throw new ValidateException('今日已签到');
        }

        // 后台「签到观看视频」开启时，要求客户端上报已看完激励视频
        if (MiniConfig::flag('is_sign_video') && (int) $this->request->param('is_video_finish', 0) !== 1) {
            throw new ValidateException('请先观看视频后再签到');
        }

        $score = $this->signScore();
        UserModel::addScore($uid, $score, 1, '每日签到');

        $user = UserModel::find($uid);

        return $this->ok([
            'code'       => 200,
            'score'      => $score,
            'user_score' => $user ? (float) $user->user_score : 0,
        ], '签到成功');
    }

    /** 签到积分：后台 sign_score 优先，缺省回落 config/my.php */
    private function signScore(): float
    {
        return MiniConfig::num('sign_score', (float) (config('my.score.sign') ?: 10));
    }
}
