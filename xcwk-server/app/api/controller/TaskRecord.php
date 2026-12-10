<?php

namespace app\api\controller;

use app\api\service\MiniConfig;
use think\facade\Db;
use think\exception\ValidateException;

/**
 * 任务记录（激励视频）
 * 契约：/TaskRecord/createTaskRecord  /TaskRecord/getTaskRecord
 *       /TaskRecord/finishVideoTask   /TaskRecord/getDayVideoFinishCount
 */
class TaskRecord extends Common
{
    public function createTaskRecord()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);
        $sucai = Db::name('sucai')->where('sucai_id', $sid)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }

        $record = Db::name('task_record')
            ->where('user_id', $uid)->where('sucai_id', $sid)->where('task_type', 1)->find();

        if (!$record) {
            $id = Db::name('task_record')->insertGetId([
                'user_id'     => $uid,
                'sucai_id'    => $sid,
                'task_type'   => 1,
                'status'      => 0,
                'tenant_id'   => $sucai['tenant_id'] ?: 1,
                'create_time' => time(),
            ]);
            $record = Db::name('task_record')->where('task_record_id', $id)->find();
        }

        return $this->ok($this->taskOut($record));
    }

    /**
     * 任务记录（原版：res 直接当记录用，读 is_finish / task_record_id / sucai_id）
     */
    public function getTaskRecord()
    {
        $uid = (int) $this->request->userInfo;
        $sid = (int) $this->request->param('sucai_id', 0);

        $record = Db::name('task_record')
            ->where('user_id', $uid)->where('sucai_id', $sid)->where('task_type', 1)->find();

        return $this->ok($this->taskOut($record));
    }

    /** 任务记录统一输出：补 is_finish / is_finish_video */
    private function taskOut($record): array
    {
        if (!$record) {
            return ['task_record_id' => 0, 'sucai_id' => 0, 'is_finish' => 0, 'is_finish_video' => 0];
        }
        $record['is_finish']       = (int) $record['status'] === 1 ? 1 : 0;
        $record['is_finish_video'] = (int) $record['status'] === 1 ? 1 : 0;
        $record['record']          = $record;

        return $record;
    }

    public function finishVideoTask()
    {
        $uid  = (int) $this->request->userInfo;
        $tid  = (int) $this->request->param('task_record_id', 0);
        $sid  = (int) $this->request->param('sucai_id', 0);

        if ($tid <= 0) {
            throw new ValidateException('缺少任务记录');
        }

        $record = Db::name('task_record')->where('task_record_id', $tid)->where('task_type', 1)->find();
        if (!$record) {
            throw new ValidateException('任务记录不存在');
        }
        // 服务端校验归属：只能用当前用户自己的任务记录
        if ((int) $record['user_id'] !== $uid) {
            throw new ValidateException('任务记录不属于当前用户');
        }
        if ($sid > 0 && (int) $record['sucai_id'] !== $sid) {
            throw new ValidateException('任务记录与素材不匹配');
        }

        // 幂等：已完成直接返回，不重复计数、不覆盖
        if ((int) $record['status'] === 1) {
            return $this->ok('finish', '任务已完成');
        }

        $sid = (int) $record['sucai_id'];
        $sucai = Db::name('sucai')->where('sucai_id', $sid)->find();
        if (!$sucai) {
            throw new ValidateException('素材不存在');
        }
        // 只有开启视频解锁的素材才允许完成任务
        if ((int) $sucai['is_open_video'] !== 1) {
            throw new ValidateException('该素材未开启视频解锁');
        }

        $start = strtotime('today');
        $end   = strtotime('tomorrow');
        // 每日任务解锁上限：后台 day_unlock_limit 优先，缺省回落 day_video_limit（默认 2）
        $dayVideoLimit = (int) Db::name('miniprogram')->where('name', 'day_video_limit')->value('data') ?: 2;
        $limit = (int) MiniConfig::num('day_unlock_limit', $dayVideoLimit);

        $count = Db::name('task_record')->where('user_id', $uid)->where('task_type', 1)
            ->where('status', 1)->whereBetween('create_time', [$start, $end])->count();
        if ($count >= $limit) {
            throw new ValidateException('今日观看视频次数已达上限');
        }

        // 条件更新：并发重复上报时只有一次能置成功
        $changed = Db::name('task_record')
            ->where('task_record_id', $tid)
            ->where('user_id', $uid)
            ->where('status', 0)
            ->update(['status' => 1]);

        if (!$changed) {
            $fresh = Db::name('task_record')->where('task_record_id', $tid)->find();
            if ($fresh && (int) $fresh['status'] === 1) {
                return $this->ok('finish', '任务已完成');
            }
            throw new ValidateException('任务状态更新失败，请重试');
        }

        // 原版用 "finish" 字符串判定成功
        return $this->ok('finish', '任务完成');
    }

    /** 今日已完成视频任务数（原版：data 直接是数字） */
    public function getDayVideoFinishCount()
    {
        $uid   = (int) $this->request->userInfo;
        $start = strtotime('today');
        $end   = strtotime('tomorrow');

        return $this->ok(Db::name('task_record')->where('user_id', $uid)->where('task_type', 1)
            ->where('status', 1)->whereBetween('create_time', [$start, $end])->count());
    }
}
