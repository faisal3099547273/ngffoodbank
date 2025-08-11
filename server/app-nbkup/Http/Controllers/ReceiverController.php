<?php

namespace App\Http\Controllers;

use Validator;
use App\Receiver;
use App\Referrer;
use App\Person;
use App\ReceiverReferrer;
use App\Schedule;
use App\Company;
use App\Ward;
use App\Location;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Auth;

use Illuminate\Support\Facades\Mail;
use App\Mail\ReceiverByReferrerAdminMail;
use App\Mail\RefferalApprovalMail;
use App\Mail\ReferralReminder;

class ReceiverController extends Controller
{
	protected $notificationController; 
	protected $personController; 
    public function __construct(PersonController $personController, NotificationController $notificationController){
		$this->notificationController = $notificationController;
		$this->personController = $personController;
	}
    public function updateReferral($id = ''){
		if($id == ''){
			$receivers = DB::table('receivers')->get()->toArray();
			foreach($receivers as $val){
				$receiver = Receiver::find($val->id);
				if($receiver){
					$refferral = DB::table('receiver_referrer')->where('receiver_id', $val->id)
					->where(function ($q) {
						return $q->where('status', 1)->orWhere('admin_approval', 0);
					})->orderBy('service_start_time', 'DESC')->get()->first();
					if(!empty($refferral) && $refferral->service_start_time !== NULL){
						$receiver->referral_start_date = $refferral->service_start_time;
					}else{
						$receiver->referral_start_date = NULL;
					}
					$receiver->save();
				}
			}
		}else{
			$receiver = Receiver::find($id);
			if($receiver){
				$refferral = DB::table('receiver_referrer')->where('receiver_id', $id)
				->where(function ($q) {
					return $q->where('status', 1)->orWhere('admin_approval', 0);
				})->orderBy('service_start_time', 'DESC')->get()->first();
				if(!empty($refferral) && $refferral->service_start_time !== NULL){
					$receiver->referral_start_date = $refferral->service_start_time;
				}else{
					$receiver->referral_start_date = NULL;
				}
				$receiver->save();
			}
		}
	}

	public function index(Request $request){
		//$this->updateReferral();
		//$roleID = Auth::user();
		//return response()->json($roleID);exit;
		// Role ID 5 means Referrer is accessing this data.
		if(  Auth::user()->user_role_id == 5 ){
			$request->merge(["referrer_id" => Auth::user()->person->referrer->id]);
		}
		
		//DB::enableQueryLog();	
		if($request->has('term')  && $request->term != '' ){
			$term = trim($request->term);	
			$query = Receiver::with(['person:id,is_referrer_number,first_name,last_name,phone,email,postcode,city,line1,line2,status', 'referrers:referrers.id,referrers.person_id,referrers.organization', 'referrers.person:id,first_name,last_name', 'receiver_referrer'])->withCount('total_parcel_received')->withCount('total_parcel_no_answer');
			if($request->has('referrer_id') && $request->referrer_id != '' ) {
				$query = $query->whereHas('referrers', function (Builder $query) use ($request) {
				    $query->where('referrer_id', $request->referrer_id);
				});
			}
			$query = $query->whereHas('person',function($q) use ($term){
				$q->where('first_name', 'LIKE', '%' . $term . '%')
				->orWhere('last_name', 'like', '%'.$term.'%')
				->orWhere('email', encryption($term))
				->orWhere('phone', encryption($term));
			});
			$query = $query->orWhere('cooking_facility', 'like', '%'.$term.'%');
			
			\DB::statement("SET SQL_MODE=''");
			$query = $query->groupBy('receivers.id')->leftJoin("receiver_referrer",function($join){
				$join->on("receivers.id","=","receiver_referrer.receiver_id")->where("receiver_referrer.status",1);
			})->orderBy('receiver_referrer.service_start_time','DESC');
			$query = $query->paginate( env('PAGINATE_LENGTH') );
			//dd(DB::getQueryLog());
			return response()->json($query);
		}
		else{		
				
			$query = Receiver::with(['person:id,is_referrer_number,first_name,last_name,phone,email,postcode,city,line1,line2,status', 'referrers:referrers.id,referrers.person_id,referrers.organization', 'referrers.person:id,first_name,last_name', 'receiver_referrer'])->withCount(['total_parcel_received', 'total_parcel_no_answer']);

			if($request->has('referrer_id') && $request->referrer_id != '' ) {
				$query = $query->whereHas('referrers', function (Builder $query) use ($request) {
				    $query->where('referrer_id', $request->referrer_id);
				});
			}

			if($request->has('cooking_facility') && $request->cooking_facility != '') {
				$query = $query->where('cooking_facility', 'LIKE', '%' . trim($request->cooking_facility) . '%');
			}

			if($request->has('from_date') && $request->from_date != '') {
				$query = $query->whereDate('created_at', '>=', $request->from_date);
			}

			if($request->has('to_date') && $request->to_date != '') {
				$query = $query->whereDate('created_at', '<=', $request->to_date);
			} 


			if($request->has('first_name') && $request->first_name != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.first_name', 'LIKE', '%' . trim($request->first_name) . '%');
				});
			}

			if($request->has('last_name') && $request->last_name != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.last_name', 'LIKE', '%' . trim($request->last_name) . '%');
				});
			}

			if($request->has('email') && $request->email != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.email', trim(encryption($request->email)));
				});
			}

			if($request->has('phone') && $request->phone != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.phone', trim(encryption($request->phone)));
				});
			}

			if($request->has('postcode') && $request->postcode != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.postcode', trim(encryption($request->postcode)));
				});
			}

			if($request->has('status') && $request->status != '' ) {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.status', trim($request->status) );
				});
			}

			if($request->has('city') && $request->city != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.city', 'LIKE', '%' . trim($request->city) . '%');
				});
			}
			$query = $query->orderBy('receivers.referral_start_date','DESC')->orderBy('receivers.updated_at','DESC');
			//print_r($query);
			if( !$request->has('export') ){
				$query = $query->paginate( env('PAGINATE_LENGTH') );
				//$query = DB::getQueryLog();
				//$query = end($query);
				//return response($query);
				
				
			}else{
				$result = $query->get()->toArray();
				$response = $this->export( $result );
				return response()->json($response);exit;
			}
			
			
			return response()->json($query);
		}
	}
	
	public function scheduled($id, $respinseJSON = true){
		$receiver = Receiver::with('activereferrers')->find($id)->toArray();
		$id = $receiver['activereferrers'][0]['pivot']['id'];
		//activereferrers
		// get receiver id from receiver_referal table
		// then join 3 table receiver / receiver_refeeral / schedule
		$receiver_referrer = ReceiverReferrer::find($id);
		$receiver = DB::table('receivers')
            ->join('persons', 'receivers.person_id', '=', 'persons.id', 'LEFT')
			->join('receiver_referrer', 'receivers.id', '=', 'receiver_referrer.receiver_id')
            ->join('schedules', 'receiver_referrer.id', '=', 'schedules.receiver_referrer_id')
            ->join('parcel_receiver', 'parcel_receiver.id', '=', 'schedules.parcel_receiver_id', 'LEFT')
            ->where('receivers.id', $receiver_referrer->receiver_id)
            ->where('schedules.deleted_at', NULL)
			->where('persons.status', 1)
            ->orderBy('schedules.schedule_date', 'asc');
            if(  Auth::user()->user_role_id == 5 ){
            	$receiver = $receiver->where('receiver_referrer.referrer_id', Auth::user()->person->referrer->id );
            }
            $receiver = $receiver->select('schedules.*', 'parcel_receiver.status as parcel_status')->get();
            

        return response()->json($receiver);


	}

	public function edit($id){
		
		//echo Auth::user()->person->referrer->id; exit;
		$receivers = Receiver::with('person','location', 'referrers.person')->orderBy('receivers.created_at','DESC')->find($id);
		$receivers->individual_receivers = $receivers->individual_receivers == null ? '' : $receivers->individual_receivers;
		return response()->json($receivers);
	}
	
	public function store(Request $request){
		$status = 1;
		$admin_approval = 1;
		
		if(  Auth::user()->user_role_id == 5 ) {
			$status = 0;
			$admin_approval = 0;
			//
			$persons = Person::where('first_name', $request->first_name)->where('last_name', $request->last_name)->where('phone', encryption($request->phone))->where('type', 'receiver')->get();
			if($persons){
				foreach($persons as $person){
					$receiver = $person->receiver;
					if($receiver){
						$referrers = $receiver->get_receiver_referrers;
						if($referrers){
							$person_id = Auth::user()->person_id;
							foreach($referrers as $referrer){
								if($referrer->person_id == $person_id){
									return response()->json(['success' => false, 'message' => 'Receiver already exists']);
								}
							}	
						}	
					}
				}
			}
			//

			// return response()->json(['success' => false, 'message' => Auth::user()->user_role_id ]);


		}
		$cooking_facility = explode(',', $request->cooking_facility);
		if(sizeof($cooking_facility) > 1){
			if (($key = array_search('none', $cooking_facility)) !== false) {
			    unset($cooking_facility[$key]);
			}
		}
		$cooking_facility = implode(',', $cooking_facility);
		$diet_items = explode(',', $request->diet_items);
		if(sizeof($diet_items) > 1){
			if (($key = array_search('none', $diet_items)) !== false) {
			    unset($diet_items[$key]);
			}
		}
		$diet_items = implode(',', $diet_items);
		$toiletries = '';
		if( $request->has('toiletries') && $request->toiletries !='' && $request->toiletries !='null' ){
			$toiletries = $request->toiletries;
		}
		
		//return response()->json($request->all());exit;
		$request->type = 'receiver';
		try{
			
			$status = 1; // Means active
			// Role ID 5 means Referrer is accessing this data.
			if(  Auth::user()->user_role_id == 5 ) {
				$status = 0;
				$request->merge(["referrer_id" => Auth::user()->person->referrer->id]);
			}
			$request->merge(["status" => $status]);
			
			DB::beginTransaction();
			//$person = new PersonController();
			$request->postcode = strtoupper(str_replace(' ', '', $request->postcode));
			$request->postcode = trim(substr_replace($request->postcode, ' '.substr($request->postcode, -3), -3));
			$person_controller_response = $this->personController->store($request);
			if($person_controller_response->getData()->success == true){
				$person_id = $person_controller_response->getData()->insert_id;
	        	$receiver = new Receiver;
				$receiver->person_id = $person_id;
				$receiver->gender = $request->gender;
				$receiver->max_parcel_recevied = $request->max_parcel_recevied;
		    	$receiver->cooking_facility = $cooking_facility;
		    	$receiver->diet_items = $diet_items;
				if($request->location != ''){
					$receiver->location_id = $request->location;
				}else{
					$receiver->location_id = null;
				}
		    	
		    	$receiver->toiletries = $toiletries;
		    	$receiver->allergies = $request->allergies;
				if($request->has('is_employed') && $request->is_employed != '' && $request->is_employed != 'null' ){
					$receiver->is_employed = $request->is_employed;
		    	}else{
					$receiver->is_employed = null;
				}
		    	$receiver->delivery_required = $request->delivery_required;
		    	if($request->has('registration_date') && $request->registration_date != '' && $request->registration_date != 'null' ){
		    		$receiver->registration_date = $request->registration_date;
		    	}
				
				// if set receiver type then it means receiver is company
				if($request->has('receiver_type') && $request->receiver_type != ''){
		    		$receiver->receiver_type = 2;
					$receiver->organization = $request->organisation;
		    	}
		    	$receiver->individual_receivers = $request->individual_receivers;
		    	$receiver->adult_17_24 = 0;
		    	$receiver->adult_25_64 = 0;
		    	$receiver->adult_65 = 0;
		    	$receiver->child_0_4 = 0;
		    	$receiver->child_5_11 = 0;
		    	$receiver->child_12_16 = 0;
		    	if($request->has('adult_17_24') && $request->adult_17_24 != '' && $request->adult_17_24 != 'null'){
		    		$receiver->adult_17_24 = $request->adult_17_24;
		    	}
		    	if($request->has('adult_25_64') && $request->adult_25_64 != '' && $request->adult_25_64 != 'null'){
		    		$receiver->adult_25_64 = $request->adult_25_64;
		    	}
		    	if($request->has('adult_65') && $request->adult_65 != '' && $request->adult_65 != 'null'){
		    		$receiver->adult_65 = $request->adult_65;
		    	}
		    	if($request->has('child_0_4') && $request->child_0_4 != '' && $request->child_0_4 != 'null'){
		    		$receiver->child_0_4 = $request->child_0_4;
		    	}
		    	if($request->has('child_5_11') && $request->child_5_11 != '' && $request->child_5_11 != 'null'){
		    		$receiver->child_5_11 = $request->child_5_11;
		    	}
		    	if($request->has('child_12_16') && $request->child_12_16 != '' && $request->child_12_16 != 'null'){
		    		$receiver->child_12_16 = $request->child_12_16;
		    	}
		    	$receiver->ethnicity = $request->ethnicity;
				$receiver->notes = ($request->has('notes') && $request->notes != '' && $request->notes != 'null' ? $request->notes : null);
				$receiver->notesforcompany = ($request->has('notesforcompany') && $request->notesforcompany != '' && $request->notesforcompany != 'null' ? $request->notesforcompany : null);
				$receiver->spoken_languages = $request->spoken_languages;
				$receiver->save();
				if ( $request->has('referrer_id') && $request->referrer_id > 0 ) {

					$service_time = ($request->has('service_time') && $request->service_time != '')?$request->service_time:0;
					if($request->has('service_start_time') && $request->service_start_time != ''){
						$service_end_time  = date('Y-m-d', strtotime("+$service_time weeks", strtotime($request->service_start_time)));	
					}else{
						$service_end_time  = '';
					}
					$referrer_primary_reason = '';
					if( $request->has('referral_reason') && $request->referral_reason !='' && $request->referral_reason !='null' ){
						$referrer_primary_reason = $request->referral_reason;
					}
					$referrer_sec_reason = '';
					if( $request->has('secondary_referral_reason') && $request->secondary_referral_reason !='' && $request->secondary_referral_reason !='null' ){
						$referrer_sec_reason = $request->secondary_referral_reason;
					}
					$receiver->referrers()->attach($request->referrer_id, ['secondary_referral_reason' => $referrer_sec_reason, 'referral_reason' => $referrer_primary_reason, 'service_time' => $service_time, 'service_start_time' => $request->service_start_time,
					'service_end_time' => $service_end_time, 'status' => $status, 'admin_approval' => $admin_approval ]);
				}
				$this->updateReferral($receiver->id);	
				DB::commit();
				
				if(  Auth::user()->user_role_id != 1  && Auth::user()->user_role_id != 2 ) {

					// If referrer added receiver record then push data into notification
					$notificationMessage = 'You have a new receiver <b>'.ucfirst($request->first_name).' '.ucfirst($request->last_name).'</b> added by referrer <b>'.ucfirst(Auth::user()->person->first_name).' '.ucfirst(Auth::user()->person->last_name).'</b>';
					$request->merge(['title' => $notificationMessage, 'link' => 'receivers']);
					$this->notificationController->store( $request );
					// send email to admin that which referrer has add which receiver
					$company = Company::first();
					$companyname = ($company && $company->name != '')?$company->name:'Foodbank';
					$org = ( Auth::user()->user_role_id == 5 )?Auth::user()->person->referrer->organization:$companyname;

					$data =  [ 'referrer_first_name' => ucfirst(Auth::user()->person->first_name), 'referrer_last_name' => ucfirst(Auth::user()->person->last_name), 'referrer_org' => $org, 'company' => $companyname, 'receiver_first_name' => ucfirst($request->first_name), 'receiver_last_name' => ucfirst($request->last_name) ];
					Mail::to($company->email)->send(new ReceiverByReferrerAdminMail($data));
				}
				return response()->json(['success' => true, 'receiver_id' => $receiver->id, 'message' => 'Receiver has been added successfully']);
			}else{
				return $person_controller_response;
			}
		}
		catch(\Exception $e){
			DB::rollback();
			return response()->json(['success' => false, 'message' => $e->getMessage() ]);
		}		
	}
	
	public function update(Request $request, $id){
		
		$status = 1;
		$admin_approval = 1;
		if(  Auth::user()->user_role_id == 5 ) {
			$status = 0;
			$admin_approval = 0;
			$person =  Receiver::find($id)->person;
			if($person && $person->type == 'receiver' && $person->status == 1){
				if( $request->is_referrer_number != 'true' && $request->is_referrer_number != 1 ){
					$personphone = Person::where('id', '!=', $person->id)->where('phone', encryption($request->phone))->where('type', 'receiver')->first();
					if($personphone){
						return response()->json(['success' => false, 'message' => 'Phone number is already taken!!!']);
					}
					$person->line1 = $request->line1;
					$person->line2 = $request->line2;
					$person->postcode = strtoupper($request->postcode);
					$person->phone = $request->phone;
					$person->city = $request->city;
					$person->save();
					return response()->json(['success' => true, 'message' => 'Receiver has been updated successfully']);
				
				}
			}
		} 

		$cooking_facility = explode(',', $request->cooking_facility);
		if(sizeof($cooking_facility) > 1){
			if (($key = array_search('none', $cooking_facility)) !== false) {
			    unset($cooking_facility[$key]);
			}
		}
		$cooking_facility = implode(',', $cooking_facility);
		$diet_items = explode(',', $request->diet_items);
		if(sizeof($diet_items) > 1){
			if (($key = array_search('none', $diet_items)) !== false) {
			    unset($diet_items[$key]);
			}
		}
		$diet_items = implode(',', $diet_items);
		$toiletries = '';
		if( $request->has('toiletries') && $request->toiletries !='' && $request->toiletries !='null' ){
			$toiletries = $request->toiletries;
		}
		
		// Role ID 5 means Referrer is accessing this data.
		if(  Auth::user()->user_role_id == 5 ) {
			$request->merge(["referrer_id" => Auth::user()->person->referrer->id]);
		}
		
		$request->type = 'receiver';
		$request->postcode = strtoupper(str_replace(' ', '', $request->postcode));
		$request->postcode = trim(substr_replace($request->postcode, ' '.substr($request->postcode, -3), -3));
		$receiver = Receiver::find($id);
		
		if($request->title == "undefined"){
			$request->title = "Mr";
		}
		// return response()->json($request->title);
		if($receiver){
			$person_controller_response = $this->personController->update($request, $receiver->person_id);
			if($person_controller_response->getData()->success == true){
		    	$receiver->cooking_facility = $cooking_facility;				
				$receiver->gender = $request->gender;
				if($request->has('is_employed') && $request->is_employed != '' && $request->is_employed != 'null' ){
					$receiver->is_employed = $request->is_employed;
		    	}else{
					$receiver->is_employed = null;
				}
		    	$receiver->diet_items = $diet_items;
				if($request->location != ''){
					$receiver->location_id = $request->location;
				}else{
					$receiver->location_id = null;
				}
				if($request->delivery_required == 1){
					$receiver->location_id = null;
				}
		    	$receiver->toiletries = $toiletries;
				$receiver->max_parcel_recevied = $request->max_parcel_recevied;
		    	$receiver->allergies = $request->allergies;
		    	$receiver->delivery_required = $request->delivery_required;
		    	if($request->has('registration_date') && $request->registration_date != '' && $request->registration_date != 'null' ){
		    		$receiver->registration_date = $request->registration_date;
		    	}

		    	// if set receiver type then it means receiver is company
				if($receiver->receiver_type == 2){
					$receiver->organization = $request->organisation;
		    	}

		    	$receiver->adult_17_24 = 0;
		    	$receiver->adult_25_64 = 0;
		    	$receiver->adult_65 = 0;
		    	$receiver->child_0_4 = 0;
		    	$receiver->child_5_11 = 0;
		    	$receiver->child_12_16 = 0;
		    	if($request->has('adult_17_24') && $request->adult_17_24 != '' && $request->adult_17_24 != 'null'){
		    		$receiver->adult_17_24 = $request->adult_17_24;
		    	}
		    	if($request->has('adult_25_64') && $request->adult_25_64 != '' && $request->adult_25_64 != 'null'){
		    		$receiver->adult_25_64 = $request->adult_25_64;
		    	}
		    	if($request->has('adult_65') && $request->adult_65 != '' && $request->adult_65 != 'null'){
		    		$receiver->adult_65 = $request->adult_65;
		    	}
		    	if($request->has('child_0_4') && $request->child_0_4 != '' && $request->child_0_4 != 'null'){
		    		$receiver->child_0_4 = $request->child_0_4;
		    	}
		    	if($request->has('child_5_11') && $request->child_5_11 != '' && $request->child_5_11 != 'null'){
		    		$receiver->child_5_11 = $request->child_5_11;
		    	}
		    	if($request->has('child_12_16') && $request->child_12_16 != '' && $request->child_12_16 != 'null'){
		    		$receiver->child_12_16 = $request->child_12_16;
		    	}
		    	$receiver->ethnicity = $request->ethnicity;
				$receiver->notes = ($request->has('notes') && $request->notes != '' && $request->notes != 'null' ? $request->notes : null);
				$receiver->notesforcompany = ($request->has('notesforcompany') && $request->notesforcompany != '' && $request->notesforcompany != 'null' ? $request->notesforcompany : null);

				$receiver->spoken_languages = $request->spoken_languages;
				$receiver->individual_receivers = $request->individual_receivers;
				$receiver->save();
				if ($request->has('referrer_id') && $request->referrer_id > 0 ) {
					$service_time = ($request->has('service_time') && $request->service_time != '')?$request->service_time:0;

					if($request->has('service_start_time') && $request->service_start_time != ''){
						$service_end_time  = date('Y-m-d', strtotime("+$service_time weeks", strtotime($request->service_start_time)));	
					}else{
						$service_end_time  = '';
					}
					$referrer_primary_reason = '';
					if( $request->has('referral_reason') && $request->referral_reason !=''  && $request->referral_reason !='null' ){
						$referrer_primary_reason = $request->referral_reason;
					}
					$referrer_sec_reason = '';
					if( $request->has('secondary_referral_reason') && $request->secondary_referral_reason !='' && $request->secondary_referral_reason !='null' ){
						$referrer_sec_reason = $request->secondary_referral_reason;
					}

					$receiver->referrers()->updateExistingPivot($request->referrer_id, ['secondary_referral_reason' => $referrer_sec_reason, 'referral_reason' => $referrer_primary_reason, 'service_time' => $service_time, 'service_start_time' => $request->service_start_time,
				'service_end_time' => $service_end_time, 'status' => $status, 'admin_approval' => $admin_approval ]);
					
					/*$receiver->activereferrers()->sync([$request->referrer_id => ['secondary_referral_reason' => $referrer_sec_reason, 'referral_reason' => $referrer_primary_reason, 'service_time' => $service_time, 'service_start_time' => $request->service_start_time,
				'service_end_time' => $service_end_time, 'status' => $status, 'admin_approval' => $admin_approval ]]);*/

				}
				$this->updateReferral($id);
				
		    	return response()->json(['success' => true, 'message' => 'Receiver has been updated successfully']);
				
			}else{
				return $person_controller_response;
			}

		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function update_receiver_status( $id, Request $request){
		// return response()->json(['result'=> $id]);exit;
		$receiver = Receiver::find($id);
		if($receiver){
			
			$referral = ReceiverReferrer::find($request->referral_id);
			// echo "<pre>";
			// print_r($referral); exit;
			if($referral && $request->status == 1){
				$receiver_referrer = ReceiverReferrer::where('receiver_id', $id)->get();
				$admin_approval = $referral->admin_approval;
				foreach ($receiver_referrer as $key => $row) {
				    if($row->id != $request->referral_id){
    					$row->status = 2;
    					$row->save();
				    }
				}
				//
				$service_time = $referral->service_time;
				$service_start_time = date('Y-m-d'); 
				$service_end_time  = date('Y-m-d', strtotime("+$service_time weeks", strtotime($service_start_time)));
				//
				$referral->service_start_time = $service_start_time;
				$referral->service_end_time = $service_end_time;
				$referral->status = 1;
				$referral->admin_approval = 1;
				$referral->save();
				if($admin_approval == 0){
					$referrer = Referrer::with('person')->find($referral->referrer_id);
					$company = Company::first();
					$companyname = ($company && $company->name != '')?$company->name:'Foodbank';
					$data =  [ 'referrer_first_name' => ucfirst($referrer->person->first_name), 'referrer_last_name' => ucfirst($referrer->person->last_name), 'receiver_first_name' => ucfirst($receiver->person->first_name), 'receiver_last_name' => ucfirst($receiver->person->last_name), 'company' => $companyname];
					Mail::to($referrer->person->email)->send(new RefferalApprovalMail($data));	
				}
			}
			//$person = new PersonController();
			//$receiver->referrers()->updateExistingPivot($referrer_id, ['admin_approval' => $admin_approval, 'status' => $status ]);
			$person_controller_response = $this->personController->update_status($request, $receiver->person_id);
			$this->updateReferral($id);
			if($person_controller_response->getData()->success == true){
				return response()->json(['success' => true, 'message' => 'Receiver status has been updated successfully']);
			}else{
				return $person_controller_response;
			}
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
		
	}
	
	public function add_referrer_receiver(Request $request){
		$status = 0;
		$admin_approval = 0;
		if(  Auth::user()->user_role_id == 1 ) {
			$status = 1;
			$admin_approval = 1;
		}


		if ( ($request->has('referrer_id') && $request->referrer_id > 0) && ($request->has('receiver_id') && $request->receiver_id > 0) ) {

			if(  Auth::user()->user_role_id != 1 ) {

				$referral = ReceiverReferrer::where('referrer_id', $request->referrer_id)->where('receiver_id', $request->receiver_id)->where('status', 1)->first();
				
				if($referral){
					$receiver_referrer = ReceiverReferrer::find($referral->id);

					$receiver_schedule = DB::table('receivers')
						->join('receiver_referrer', 'receivers.id', '=', 'receiver_referrer.receiver_id')
						->join('schedules', 'receiver_referrer.id', '=', 'schedules.receiver_referrer_id')
						->where('receivers.id', $receiver_referrer->receiver_id)
						->where('schedules.deleted_at', NULL)
						->select('schedules.*')
						->where('schedules.status', 0)
						->orderBy('schedules.schedule_date', 'desc')
						->first();
					 $service_time = ($request->has('service_time') && $request->service_time != '')?$request->service_time:0;
							
					$service_end_time  = date('Y-m-d', strtotime("+$service_time weeks", strtotime($request->service_start_time)));	
				   
					if($referral && $receiver_schedule ){
						/*return response()->json(['referral-service-end-time' => $referral->service_end_time, 'schedule_date' => $receiver_schedule->schedule_date, 'end-time-in-both' => $service_end_time ]);*/
						$till_date = ($receiver_schedule->schedule_date > $referral->service_end_time)?$receiver_schedule->schedule_date:$referral->service_end_time;	
						if( ($referral->service_end_time >= $request->service_start_time ) || ($receiver_schedule->schedule_date >= $request->service_start_time ) ){
							return response()->json(['success' => false, 'message' => 'This receiver is already scheduled till '.date('d M, Y', strtotime($till_date))]);
						}
					}
				}

			}


			$receiver = Receiver::find($request->receiver_id);
			if($receiver){
				$receiver_referrer = ReceiverReferrer::where('receiver_id', $request->receiver_id)->get();
				if(  Auth::user()->user_role_id == 1 ) {
					foreach ($receiver_referrer as $key => $row) {
						$row->status = 0;
						$row->save();
					}
				}
				$service_time = NULL;
				$service_start_time = NULL;
				$referral_reason = NULL;
				$service_end_time = NULL;
				if( $request->has('service_time') && $request->service_time != '' ){
					$service_time = $request->service_time;
				}
				if( $request->has('service_start_time') && $request->service_start_time != '' ){
					$service_start_time = $request->service_start_time;
					$service_end_time = date('Y-m-d', strtotime("+$service_time weeks", strtotime($request->service_start_time)));
				}
				if( $request->has('referral_reason') && $request->referral_reason != '' ){
					$referral_reason = $request->referral_reason;
				}
				$receiver->referrers()->attach($request->referrer_id, ['service_time' => $service_time, 'service_start_time' => $service_start_time, 'referral_reason' => $referral_reason, 'service_end_time' => $service_end_time, 'status' => $status, 'admin_approval' => $admin_approval ]);
				if(  Auth::user()->user_role_id != 1  && Auth::user()->user_role_id != 2 ) {
					
					$notificationMessage = 'A new referral has been added by '.ucfirst(Auth::user()->person->first_name).' '.ucfirst(Auth::user()->person->last_name).' for '.ucfirst($receiver->person->first_name).' '.ucfirst($receiver->person->last_name);
						$request->merge(['title' => $notificationMessage, 'link' => 'receivers']);
						$this->notificationController->store( $request );

						// send email to admin that which referrer has add which receiver
					$company = Company::first();
					$companyname = ($company && $company->name != '')?$company->name:'Foodbank';
					$org = ( Auth::user()->user_role_id == 5 )?Auth::user()->person->referrer->organization:$companyname;
					$data =  [ 'referrer_first_name' => ucfirst(Auth::user()->person->first_name), 'referrer_last_name' => ucfirst(Auth::user()->person->last_name), 'referrer_org' => $org, 'company' => $companyname, 'receiver_first_name' => ucfirst($receiver->person->first_name), 'receiver_last_name' => ucfirst($receiver->person->last_name) ];
					Mail::to($company->email)->send(new ReceiverByReferrerAdminMail($data));


				}
				$this->updateReferral($request->receiver_id);
				$referrer = Referrer::with('person')->find($request->referrer_id);
				return response()->json(['success' => true, 'message' => 'Referral has been added successfully', 'data' => $referrer]);
			}
			
		}
	}
	
	
	public function delete($id){
		// Role ID 5 means Referrer is accessing this data.
		if(  Auth::user()->user_role_id == 5 ) {
			//$request->merge(["referrer_id" => Auth::user()->person->referrer->id]);
			$person = Person::where(['id' => $id], ['added_by' => Auth::user()->person->referrer->id])->first();
		}else{
			$person = Person::find($id);
		}
		
		if($person){
			try{
				DB::beginTransaction();
				//$person->receiver()->childs()->forceDelete();
				$person->receiver()->delete();
				$person->deleted_by = Auth::user()->id;
				$person->save();
				$person->delete();
				DB::commit();
				return response()->json(['success' => true, 'code' => '200', 'message' => 'Receiver has been deleted successfully']);
			}
			catch(\Exception $e){
				DB::rollback();
				return response()->json(['success' => false, 'message' => $e->getMessage() ]);
			}	
		}
		else{
			return response()->json(['success' => false, 'code' => '204', 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function referral_status($receiver_id, $referrer_id, $id, Request $request){
		$receiver_referrer = ReceiverReferrer::find($id);
		$admin_approval = $receiver_referrer->admin_approval;
		$status = 0;
		$receiver = Receiver::find($receiver_id);
		if($receiver){
			if($request->status == 1){
				$status = 1;
				$admin_approval = 1;
				$receivers_referrer = ReceiverReferrer::where('receiver_id', $receiver->id)->get();
				foreach ($receivers_referrer as $key => $row) {
					$row->status = 0;
					$row->save();
				}
			}
		}
		else{
			return response()->json(['success' => false, 'message' => 'No record found']);
		}
		$receiver_referrer = ReceiverReferrer::find($id);
		$receiver_referrer->admin_approval = $admin_approval;
		$receiver_referrer->status = $status;
		$receiver_referrer->save();
		/*$receiver->referrers()->updateExistingPivot($referrer_id, ['admin_approval' => $admin_approval, 'status' => $status ]);*/
		return response()->json(['success' => true, 'message' => 'Referral status has been updated successfully']);
	}

	public function delete_referral($id){
		$receiver_referrer = ReceiverReferrer::find($id);
		if($receiver_referrer){
			if($receiver_referrer->status == 0 && $receiver_referrer->admin_approval == 0 ){
				$receiver_referrer->delete();
				$this->updateReferral($receiver_referrer->receiver_id);
				return response()->json(['success' => true, 'message' => 'Rceiver refferal has been deleted successfully']);
			}
		}
		return response()->json(['success' => false, 'message' => 'No record found']);
		
	}

	public function receivers(){

		$receivers = Receiver::whereHas(
	        'person', function ($query) {
	            $query->where('status', 1);
	        }
	    )
	    ->with('person')
	    ->get(['id', 'person_id', 'receiver_type', 'organization']);
	   
		//$receivers = Receiver::with('person')->get(['id', 'person_id']);
		$receiver_arr = [];
		$i_receiver = 0;
		$i_company = 0;
		$i_allreceivers = 0;
		$receiver_arr['all_receivers'][$i_allreceivers]['id'] = '';
		$receiver_arr['all_receivers'][$i_allreceivers]['text'] = '--- Please Select ---';
		$receiver_arr['receiver'][$i_receiver]['id'] = '';
		$receiver_arr['receiver'][$i_receiver]['text'] = '--- Please Select ---';
		$receiver_arr['company'][$i_company]['id'] = '';
		$receiver_arr['company'][$i_company]['text'] = '--- Please Select ---';
		foreach ($receivers as $key => $receiver) {
			$all_receivertext = ($receiver->receiver_type == 2 && $receiver->organization !== '' )?$receiver->organization.' - '.$receiver->person->phone:ucfirst($receiver->person->first_name).' '.ucfirst($receiver->person->last_name).' - '.$receiver->person->phone;
			$i_allreceivers++;
			$receiver_arr['all_receivers'][$i_allreceivers]['id'] = $receiver->id;
				$receiver_arr['all_receivers'][$i_allreceivers]['text'] = $all_receivertext;
			if($receiver->receiver_type == 1){
				$i_receiver++;
				$receiver_arr['receiver'][$i_receiver]['id'] = $receiver->id;
				$receiver_arr['receiver'][$i_receiver]['text'] = $receiver->person->first_name.' '.$receiver->person->last_name.' - '.$receiver->person->phone;
			}else{
				$i_company++;
				$receiver_arr['company'][$i_company]['id'] = $receiver->id;
				$receiver_arr['company'][$i_company]['text'] = $receiver->organization.' - '.$receiver->person->phone;
			}
			
		}
		return response()->json($receiver_arr);
	}

	// Reminders to the receivers one week before the end that their referral is coming to an end.
	// public function referral_reminder(){

	// 	$company = Company::first();
    //     $query = Receiver::with(['referrerreminder', 'person', 'activereferrers.person']);
	// 	$query = $query->whereHas('referrerreminder',function($q) use ($query){
	// 		$q->where('status', 1)->whereRaw('DATE_ADD(CURDATE(),INTERVAL 7 DAY) = service_end_time');
	// 	});
	// 	$query = $query->get();
		
	// 	foreach($query as $row){
	// 		$active_person = $row->activereferrers->toArray();
	// 		$end_time = $row->referrerreminder->toArray();
	// 		$data['first_name'] = $row->person->first_name;
	// 		$data['last_name'] = $row->person->last_name;
	// 		$data['mail'] = $row->person->email;
    //         $data['company'] = $company->company_name;
	// 		$data['referrer_name'] = $active_person[0]['person']['first_name'].' '.$active_person[0]['person']['last_name'];
	// 		$data['end_date'] = $end_time[0]['pivot']['service_end_time'];
	// 		if($data['mail'] != ''){
	// 			Mail::to($data['mail'])->send(new ReferralReminder($data));
	// 		}
			
	// 	}
	// }

	public function list_scheduled_receiver(Request $request){
		
		$query = Receiver::with(['person:id,is_referrer_number,first_name,last_name,phone,email,postcode,city,line1,line2,status', 'referrers:referrers.id,referrers.person_id,referrers.organization', 'referrers.person:id,first_name,last_name', 'receiver_referrer'])->has('referrers');

		$query = $query->whereHas('person', function (Builder $query) use ($request) {
			$query = $query->where('persons.first_name', 'LIKE', '%' . trim($request->term) . '%')->orWhere('persons.last_name', 'LIKE', '%' . trim($request->term) . '%');
			$query = $query->where('persons.status', 1);

		});
	
		$query = $query->get();
		return response()->json($query);
        
	}

	public function ward_options(Request $request){
		$query = Ward::get();
		$i = 0;
		$ward_arr = [];
		$ward_arr[$i]['id'] = '';
		$ward_arr[$i]['text'] = '--- Please Select ---';
		foreach ($query as $key => $ward) {
			$i++;
			$ward_arr[$i]['id'] = $ward->id;
			$ward_arr[$i]['text'] = ucfirst($ward->title);	
		}
		return response()->json($ward_arr);		
	}
	
	public function loctions_options(Request $request){
		$query = Location::get();
		$i = 0;
		$location_arr = [];
		$location_arr[$i]['id'] = '';
		$location_arr[$i]['text'] = '--- Please Select ---';
		foreach ($query as $key => $location) {
			$i++;
			$location_arr[$i]['id'] = $location->id;
			$location_arr[$i]['text'] = $location->location_name." ".$location->place;	
		}
		return response()->json($location_arr);		
	}
	public function loctions_schedule(Request $request){
		$query = Location::get();
		$i = 0;
		$location_arr = [];
		$location_arr[$i]['id'] = '';
		$location_arr[$i]['text'] = '--- All Locations ---';
		foreach ($query as $key => $location) {
			$i++;
			$location_arr[$i]['id'] = $location->id;
			$location_arr[$i]['text'] = $location->location_name;	
		}
		return response()->json($location_arr);		
	}


	public function export( $data ){
		$columns = array('Receiver First Name', 'Receiver Last Name', 'Email', 'Phone', 'Is Referrer Number', 'Line 1', 'Line 2', 'Postcode', 'City', 'Gender', 'Ethnicity', 'Cooking Facility', 'Dietary items', 'Toiletries', 'Anyone in the household employed','Delivery Required', 'Allergies', 'Notes', 'Spoken Languages', 'Children 0 - 4 yrs', 'Children 5 - 11 yrs', 'Children 12 - 16 yrs', 'Adults 17 – 24 yrs', 'Adults 25 – 64 yrs', 'Adults 65+ yrs', 'Referrered By', 'Referral Start Date', 'Referral End Date', 'Total Received Parcel');
		$result = [];
		foreach ($data as $key => $row) {
			$is_referrer_number = ($row['person']['is_referrer_number'] == 1)?'Yes':'No';
			$result[] = [ucfirst($row['person']['first_name']), ucfirst($row['person']['last_name']), $row['person']['email'], $row['person']['phone'], $is_referrer_number, $row['person']['line1'], $row['person']['line2'], strtoupper($row['person']['postcode']), $row['person']['city'], ($row['gender'] !== NULL ? $row['gender'] : 'N/A'),(!empty($row['ethnicity']) && $row['ethnicity'] != 'null' ? $row['ethnicity'] : 'N/A'), $row['cooking_facility'], $row['diet_items'], $row['toiletries'], ($row['is_employed']==1?'Yes':($row['is_employed']===0?'No':'N/A')), ($row['delivery_required']==1?'Yes':'No'), $row['allergies'], ($row['notes'] !== NULL?$row['notes']: ''), ($row['spoken_languages'] !== NULL?$row['spoken_languages']:''), $row['child_0_4'], $row['child_5_11'], $row['child_12_16'], $row['adult_17_24'], $row['adult_25_64'], $row['adult_65'], (!empty($row['referrers'])? ucfirst($row['referrers'][0]['person']['first_name']).' '.ucfirst($row['referrers'][0]['person']['last_name']):'').(isset($row['referrers'][0]['organization']) ? ' | '.ucfirst($row['referrers'][0]['organization']) : ''), (isset($row['referrers'][0]['pivot']['service_start_time']) && $row['referrers'][0]['pivot']['service_start_time'] != '' ? date('d/m/Y', strtotime($row['referrers'][0]['pivot']['service_start_time'])) : ''), (isset($row['referrers'][0]['pivot']['service_end_time']) && $row['referrers'][0]['pivot']['service_end_time'] != '' ? date('d/m/Y', strtotime($row['referrers'][0]['pivot']['service_end_time'])) : ''), $row['total_parcel_received_count'] + $row['total_parcels'] ];
		}
		return ['columns' => $columns, 'data' => $result];
	}
}
