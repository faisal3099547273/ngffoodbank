<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Receiverchildren extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    protected $table = 'receiverchildren';

    protected $fillable = ['name', 'dob'];
    
    public function setDobAttribute($value)
    {
        $this->attributes['dob'] = date('Y-m-d', strtotime($value));
    }

    public function setNameAttribute($value)
    {
        $this->attributes['name'] = encryption($value);
    }

    public function getNameAttribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }

}
