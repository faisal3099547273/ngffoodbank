<?php
namespace App;
use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Location;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class ParcelReceiver extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    protected $table = 'parcel_receiver';

    protected $guarded = [];

    public function parcel_carrier(){
        return $this->belongsTo('App\User', 'parcel_carrier', 'id');
    }
    public function location()
    {
        return $this->belongsTo(Location::class, 'location_id', 'id');
    }
    public function parcel(){
    	return $this->belongsTo('App\Parcel');
    }

    public function receiver(){
    	return $this->belongsTo('App\Receiver');
    }

    public function allreceiver(){
        return $this->belongsTo('App\Receiver', 'receiver_id', 'id')/*->withTrashed()*/;
    }

    public function referrer(){
        return $this->belongsTo('App\Referrer');
    }

    public function childs(){
    	return $this->hasMany('App\Receiverchildren', 'receiver_id', 'id');
    }


    public function schedule(){
        return $this->hasOne('App\Schedule', 'parcel_receiver_id', 'id');
    }

  
}
