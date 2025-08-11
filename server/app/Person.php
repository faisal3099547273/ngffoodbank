<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Person extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    protected $table = 'persons';

    // protected $hidden = array('created_at', 'updated_at','title');
    protected $hidden = array('created_at', 'updated_at');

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

    public function setPhoneAttribute($value)
    {
        // Strip out all characters apart from numbers
        $contact_number = preg_replace('/[^0-9]+/', '', $value);

        // Remove the 2 digit international code (+44)
        if (substr($contact_number, 0, 2) == '44') {
            $contact_number = substr($contact_number, 2);
            $contact_number = '0'.$contact_number;
        }

        // Remove the 4 digit international code (0044)
        if (substr($contact_number, 0, 4) == '0044') {
            $contact_number = substr($contact_number, 4);
            $contact_number = '0'.$contact_number;
        }
        
        $this->attributes['phone'] = encryption($contact_number);
    }

    public function getPhoneAttribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }

    public function setLine1Attribute($value)
    {
        $this->attributes['line1'] = encryption($value);
    }

    public function getLine1Attribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }

    public function setLine2Attribute($value)
    {
        $this->attributes['line2'] = encryption($value);
    }

    public function getLine2Attribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }

    public function setPostcodeAttribute($value)
    {
        $this->attributes['postcode'] = encryption($value);
    }

    public function getPostcodeAttribute($value)
    {
        try {
            return decryption($value);
        } catch (\Exception $e) {
            return $value;
        }
    }
    
    public function user(){
        return $this->hasOne('App\User');
    }
    
    public function referrer(){
        return $this->hasOne('App\Referrer');
    }

    public function receiver(){
        return $this->hasOne('App\Receiver');
    }

    public function company(){
        return $this->belongsTo('App\Company');
    }

    public function role(){
        return $this->belongsTo('App\UserRole', 'user_role_id', 'id');
    }

    public function donor(){
        return $this->hasOne('App\Donor');
    }
}
