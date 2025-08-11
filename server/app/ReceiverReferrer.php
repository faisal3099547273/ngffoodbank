<?php
namespace App;
use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class ReceiverReferrer extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    protected $table = 'receiver_referrer';

    public function receiver(){
    	return $this->belongsTo('App\Receiver');
    }
    public function location()
    {
        return $this->belongsTo(Location::class, 'location_id', 'id');
    }
    // public function referrer(){
    // 	return $this->belongsTo('App\Referrer', 'referrer_id', 'id')->withPivot([
    //         'id',
    //         'service_time',
    //         'referral_reason',
    //         'secondary_referral_reason',
    //         'status',
    //         'service_start_time',
    //         'service_end_time',
    //         'admin_approval',
    //         'deleted_at'
    //     ]);
    // }


    public function totalSchedule(){

        return $this->hasMany('App\Schedule');
    }
    
    
    
}
