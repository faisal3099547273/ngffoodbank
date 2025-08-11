<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;
use Auth;
use App\Person;
use App\Referrer;
use App\Location;
use App\ReceiverReferrer;
use App\Receiver;
class CheckIn extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    protected $table = "check_ins";
    protected $guarded = [];

    public function receiver(){
        return $this->belongsTo('App\Receiver');
    }
    public function person(){
        return $this->belongsTo('App\Person');
    }
   
}
