<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Stock extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    public function items()
    {
        return $this->belongsToMany('App\Item')->withTrashed()->withPivot('expiry_date', 'stock_quantity', 'id')->withTimestamps();
    }

    public function user(){
    	return $this->belongsTo('App\User');
    }
}
