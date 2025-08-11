<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Model implements JWTSubject, AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'username', 'password', 'status', 'api_token'
    ];

    /**
     * The attributes excluded from the model's JSON form.
     *
     * @var array
     */
	protected $hidden = [
        'password', 'remember_token', 'api_token', 'created_at', 'updated_at', 'deleted_at'
    ];

    public function person(){
        return $this->belongsTo('App\Person');
    }

    public function role(){
        return $this->belongsTo('App\UserRole', 'user_role_id', 'id');
    }
	
	public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [
            'id'  => $this->id,
            'username' => $this->username,
            'first_name' => $this->person->first_name,
            'last_name' => $this->person->last_name,
            'phone' => $this->person->phone,
            'role_id' => $this->role->id,
            'role' => $this->role->title,
            'capibilities' => $this->role->capabilities,
            'settings' => $this->person->company
        ];
    }
}
