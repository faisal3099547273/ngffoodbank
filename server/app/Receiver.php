<?php

namespace App;

use Illuminate\Auth\Authenticatable;
use Laravel\Lumen\Auth\Authorizable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\Access\Authorizable as AuthorizableContract;
use Auth;
use App\Person;
use App\Referrer;
use App\Location;
use App\ReceiverReferrer;
class Receiver extends Model implements AuthenticatableContract, AuthorizableContract
{
    use Authenticatable, Authorizable;

    use SoftDeletes;

    public function person(){
        return $this->belongsTo('App\Person');
    }   
    // public function location()
    // {
    //     return $this->belongsTo(Location::class, 'location_id');
    // }
    public function location()
    {
        return $this->belongsTo(Location::class, 'location_id', 'id');
    }
    public function activeperson(){
        return $this->belongsTo('App\Person')->where('status', 1);
    }

    public function allperson(){
        return $this->belongsTo('App\Person', 'person_id', 'id')/*->withTrashed()*/;
    }

    public function get_receiver_referrers(){
        return $this->belongsToMany('App\Referrer')->withTimestamps()->wherePivot('deleted_at', NULL)/*->wherePivot('status', 1)*/->withPivot([
            'id',
            'service_time',
            'referral_reason',
            'secondary_referral_reason',
            'status',
            'service_start_time',
            'service_end_time',
            'schedule_start_date',
            'delivery_gap',
            'admin_approval',
            'deleted_at'
        ])->orderBy('pivot_status','desc')->orderBy('pivot_service_end_time','desc');
    
    }

    public function referrers(){
        if(  Auth::user()->user_role_id == 5 ) {
            
            $person_id = Auth::user()->person_id;
            $person = Person::find($person_id);
            $referrer = Referrer::where('person_id', $person->id)->first();
            return $this->belongsToMany('App\Referrer')->withTimestamps()->wherePivot('deleted_at', NULL)/*->wherePivot('status', 1)*/->wherePivot('referrer_id', $referrer->id)->withPivot([
                'id',
                'service_time',
                'referral_reason',
                'secondary_referral_reason',
                'status',
                'service_start_time',
                'service_end_time',
                'schedule_start_date',
                'delivery_gap',
                'admin_approval',
                'deleted_at'
            ])->orderBy('pivot_status','desc')->orderBy('pivot_service_end_time','desc');
        }
        else{
            return $this->belongsToMany('App\Referrer')->withTimestamps()->wherePivot('deleted_at', NULL)/*->wherePivot('status', 1)*/->withPivot([
                'id',
                'service_time',
                'referral_reason',
                'secondary_referral_reason',
                'status',
                'service_start_time',
                'service_end_time',
                'schedule_start_date',
                'delivery_gap',
                'admin_approval',
                'deleted_at'
            ])->orderBy('pivot_status','desc')->orderBy('pivot_service_end_time','desc');
        }
        

    }

    public function referrerreminder(){
            return $this->belongsToMany('App\Referrer')->withTimestamps()->wherePivot('deleted_at', NULL)->wherePivot('status', 1)->withPivot([
                'id',
                'service_time',
                'referral_reason',
                'secondary_referral_reason',
                'status',
                'service_start_time',
                'service_end_time',
                'schedule_start_date',
                'delivery_gap',
                'admin_approval',
                'deleted_at'
            ])/*->orderBy('pivot_status','desc')->orderBy('pivot_service_end_time','desc')*/;
    }

    public function activereferrers(){
        if(  Auth::user()->user_role_id == 5 ) {
            
            $person_id = Auth::user()->person_id;
            $person = Person::find($person_id);
            $referrer = Referrer::where('person_id', $person->id)->first();
            return $this->belongsToMany('App\Referrer')->withTimestamps()->wherePivot('deleted_at', NULL)->wherePivot('status', 1)->wherePivot('referrer_id', $referrer->id)->withPivot([
                'id',
                'service_time',
                'referral_reason',
                'secondary_referral_reason',
                'status',
                'service_start_time',
                'service_end_time',
                'schedule_start_date',
                'delivery_gap',
                'admin_approval',
                'deleted_at'
            ])->orderBy('pivot_status','desc')->orderBy('pivot_service_end_time','desc');
        }
        else{
            return $this->belongsToMany('App\Referrer')->withTimestamps()->wherePivot('deleted_at', NULL)->wherePivot('status', 1)->withPivot([
                'id',
                'service_time',
                'referral_reason',
                'secondary_referral_reason',
                'status',
                'service_start_time',
                'service_end_time',
                'schedule_start_date',
                'delivery_gap',
                'admin_approval',
                'deleted_at'
            ])/*->orderBy('pivot_status','desc')->orderBy('pivot_service_end_time','desc')*/;
        }
        

    }


    public function all_referrers(){
        return $this->belongsToMany('App\Referrer')->withTimestamps()->withPivot([
                'id',
                'service_time',
                'referral_reason',
                'secondary_referral_reason',
                'status',
                'service_start_time',
                'service_end_time',
                'schedule_start_date',
                'delivery_gap',
                'admin_approval'
            ]);

    }

    public function schedulereferrers(){
        return $this->belongsToMany('App\Referrer')->withTimestamps()->wherePivot('status', 1)/*->wherePivot('service_start_time', '<=', date('Y-m-d'))*/->where('service_end_time', '>=', date('Y-m-d'))->wherePivot('schedule_start_date', null)->withPivot([
                'id',
                'service_time',
                'referral_reason',
                'secondary_referral_reason',
                'status',
                'service_start_time',
                'service_end_time',
                'schedule_start_date',
                'delivery_gap',
                'admin_approval'
            ]);

    }

    public function childs(){
        return $this->hasMany('App\Receiverchildren', 'receiver_id', 'id');
    }


    public function receiverplan(){
        return $this->hasMany('App\ReceiverPlan', 'receiver_id', 'id');
    }

    public function parcels()
    {
        return $this->belongsToMany('App\Parcel')->withTimestamps()->withPivot([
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

    public function totalParcel(){

        return $this->hasMany('App\ReceiverReferrer');
    } 
    public function totalParcelCount(){

        return $this->hasMany('App\ReceiverReferrer')->withCount('totalSchedule');
    } 
    public function total_parcel_received()
    {
        // return $this->belongsToMany('App\Parcel')->withTimestamps()->wherePivot('status', 1)->withPivot([
        return $this->belongsToMany('App\Parcel')->withTimestamps()->withPivot([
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

     public function total_parcel_no_answer()
    {
        return $this->belongsToMany('App\Parcel')->withTimestamps()->wherePivot('status', 2)->withPivot([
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

    public function total_parcel_cancled()
    {
        return $this->belongsToMany('App\Parcel')->withTimestamps()->wherePivot('status', 3)->withPivot([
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


    public function received_parcel()
    {
        return $this->hasMany('App\ParcelReceiver', 'receiver_id', 'id')->where('status', 1);
    }

    public function receiver_referrer()
    {
        return $this->hasMany('App\ReceiverReferrer', 'receiver_id', 'id')->orderBy('updated_at','desc');
    }


     public function parcel_received()
    {
        return $this->hasMany('App\ParcelReceiver', 'receiver_id', 'id');
    }


    public function received_parcel_max()
    {
        return $this->hasOne('App\ParcelReceiver', 'receiver_id', 'id')->where('status', 1)->orderByDesc('delivery_date');
    }

    public function parcelsrollover()
    {
        return $this->belongsToMany('App\Parcel')->withTimestamps()->wherePivot('status', 2)->withPivot([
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

    public static function boot() {
        parent::boot();
        self::deleting(function($receiver) { // before delete() method call this
             $receiver->childs()->each(function($childs) {
                $childs->delete();
             });
        });
    }
   
}
