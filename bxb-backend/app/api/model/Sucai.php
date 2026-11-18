<?php

namespace app\api\model;

use think\Model;

class Sucai extends Model
{
    protected $name = 'sucai';
    protected $pk   = 'sucai_id';
    protected $autoWriteTimestamp = false;

    public function author()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function cat()
    {
        return $this->belongsTo(SucaiCat::class, 'sucai_cat_id', 'sucai_cat_id');
    }

    /** 是否为免费素材（无需任何解锁） */
    public function isFree(): bool
    {
        return (float) $this->sucai_price <= 0
            && (float) $this->sucai_score <= 0
            && (int) $this->vip_id === 0
            && (int) $this->is_open_video === 0
            && (int) $this->is_open_invite === 0
            && (int) $this->is_vip_unlock_open === 0;
    }
}
