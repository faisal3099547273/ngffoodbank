<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Referrer extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    public function setOrganizationAttribute($value)
    {
        $this->attributes['organization'] = encryption($value);
    }

    public function getOrganizationAttribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }

    public function person(){
    	return $this->belongsTo('App\Person');
    }

    public function receivers(){
        return $this->belongsToMany('App\Receiver')->withTimestamps()/*->wherePivot('status', 1)*/->wherePivot('deleted_at', NULL)->withPivot([
                            'id',
                            'service_time',
                            'referral_reason',
                            'secondary_referral_reason',
                            'status',
                            'service_start_time',
                            'service_end_time',
                            'admin_approval',
                            'deleted_at'
                        ])->orderBy('pivot_status','desc')->orderBy('pivot_service_end_time','desc');

    }

    public function all_receivers(){
        return $this->belongsToMany('App\Receiver')->withTimestamps()->withPivot([
                            'id',
                            'service_time',
                            'referral_reason',
                            'secondary_referral_reason',
                            'status',
                            'service_start_time',
                            'service_end_time',
                            'admin_approval'
                        ]);

    }

    
}
