<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Donor extends Model implements AuthenticatableContract, AuthorizableContract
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

    public function donations(){
        return $this->hasMany('App\Donation');
    }

    /*public function donations()
    {
        return $this->belongsToMany('App\Donation');
    }*/

}
