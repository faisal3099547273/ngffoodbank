<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Parcel extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;
    
    public function user(){
    	return $this->belongsTo('App\User');
    }

    public function items()
    {
        return $this->belongsToMany('App\Item')->withPivot('quantity')->withTimestamps();
    }

    public function receivers()
    {
        return $this->belongsToMany('App\Receiver')/*->withPivot('quantity')*/->withTimestamps()->withPivot([
                            'id',
                            'parcel_qty',
                            'bag_qty',
                            'type',
                            'status',
                            'receipt_no',
                            'received_by',
                            'delivered_by',
                            'delivery_date'
                        ]);
    }

    /*public function receiversnoanswer()
    {
        return $this->belongsToMany('App\Receiver')->withTimestamps()->wherePivot('status', 2)->withPivot([
                            'id',
                            'parcel_qty',
                            'bag_qty',
                            'type',
                            'status',
                            'receipt_no',
                            'received_by',
                            'delivered_by',
                            'delivery_date'
                        ]);
    }*/

    /*public function receivers()
    {
        return $this->hasManyThrough('App\Receiver', 'App\Person');
    }*/
}
