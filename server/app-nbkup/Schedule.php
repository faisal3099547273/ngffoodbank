<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Schedule extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    public function receiver_referrer_todo()
    {
        return $this->belongsTo('App\ReceiverReferrer', 'receiver_referrer_id', 'id')->wherePivot('status', 1);
    }

    public function receiver_referrer()
    {
        return $this->belongsTo('App\ReceiverReferrer', 'receiver_referrer_id', 'id');
    }
    

    public function parcel_receiver()
    {
        return $this->belongsTo('App\ParcelReceiver', 'parcel_receiver_id', 'id');
    }

}
