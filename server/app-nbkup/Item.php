<?php
namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;

class Item extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    protected $fillable = ['item_name','parrent', 'category_id', 'unit_id', 'description', 'barcode', 'slug', 'measuring_value'];

    protected $hidden = array('created_at', 'updated_at');
    
    public function category(){
        return $this->belongsTo('App\Category');
    }
    public function parent()
{
    return $this->belongsTo('App\Item','parrent'); 
}

    public function unit(){
        return $this->belongsTo('App\Unit');
    }

    public function donations()
    {
        return $this->belongsToMany('App\Donation')->withPivot('expiry_date', 'stock_quantity', 'id')->withTimestamps();
    }

    public function parcels()
    {
        return $this->belongsToMany('App\Parcel');
    }
}
