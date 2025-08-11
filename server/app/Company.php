<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Company extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    protected $hidden = array('created_at', 'updated_at');

    use SoftDeletes;

     public function setPhoneAttribute($value)
    {
        $this->attributes['phone'] = encryption($value);
    }

    public function getPhoneAttribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }

    public function setCompanyNameAttribute($value)
    {
        $this->attributes['company_name'] = encryption($value);
    }

    public function getCompanyNameAttribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }

    public function setEmailAttribute($value)
    {
        $this->attributes['email'] = encryption($value);
    }

    public function getEmailAttribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }
}
