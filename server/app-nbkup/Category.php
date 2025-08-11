<?php
namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Category extends Model implements AuthenticatableContract, AuthorizableContract
{
	use Authenticatable, Authorizable;

	use SoftDeletes;

	public function parent_category()
    {
        return $this->belongsTo(Category::class, 'parent_id', 'id');
    }
	
	public function childrenCategories()
	{
		return $this->hasMany(Category::class, 'parent_id', 'id')->with('childrenCategories');
	}
}
