<?php

namespace App\Http\Controllers;

use Validator;
use App\Referrer;
use App\Person;
use App\User;
use App\ParcelReceiver;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Auth;

class ReferrerController extends PersonController
{
    public function __construct(){}
    
	public function index(Request $request){
		if($request->has('term') && $request->term != '' ){
			$term = trim($request->term);	
			$query = Referrer::with('person:id,title,first_name,last_name,phone,email,postcode,city,line1,line2,status')->with('person.user')->withCount('receivers')->whereHas('person',function($q) use ($term){
				$q->where('first_name', 'LIKE', '%' . trim($term) . '%')
				->orWhere('last_name', 'like', '%'.trim($term).'%')
				->orWhere('email', encryption($term))
				->orWhere('phone', encryption($term));
			})->orWhere('organization', encryption($term))
			->orWhere('organization_type', 'like', '%'.$term.'%')
			->orderBy('referrers.created_at','DESC')
			->paginate( env('PAGINATE_LENGTH') );

			return response()->json($query);
		}
		else{
			$query = Referrer::with('person:id,title,first_name,last_name,phone,email,postcode,city,line1,line2,status')->with('person.user')->withCount('receivers');
	        if($request->has('organization') && $request->organization != '') {
				$query = $query->where('organization', encryption($request->organization));
			}

			if($request->has('organization_type') && $request->organization_type != '') {
				$query = $query->where('organization_type', 'LIKE', '%' . trim($request->organization_type) . '%');
			}

			if($request->has('service_time') && $request->service_time != '') {
				$query = $query->where('service_time', '=', $request->service_time);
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
				    $query = $query->where('persons.email', encryption($request->email));
				});
			}

			if($request->has('phone') && $request->phone != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.phone', encryption($request->phone));
				});
			}

			if($request->has('postcode') && $request->postcode != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.postcode', encryption($request->postcode));
				});
			}

			if($request->has('city') && $request->city != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.city', 'LIKE', '%' . trim($request->city) . '%');
				});
			}

			$query = $query->orderBy('referrers.created_at','DESC');
			if( !$request->has('export') ){
				$query = $query->paginate( env('PAGINATE_LENGTH') );
			}else{
				$result = $query->get()->toArray();
				$response = $this->export( $result );
				return response()->json($response);exit;
			}
			
			return response()->json($query);
		}

	}
	
	public function edit($id){
		$referrer = Referrer::with('person')->find($id);
		return response()->json($referrer);
	}
	
	public function store(Request $request){
		$request->type = 'referrer';
		try{

			DB::beginTransaction();

			$person = new PersonController();
			$request->referrer = true;
			$person_controller_response = $person->store($request);
			if($person_controller_response->getData()->success == true){
				$person_id = $person_controller_response->getData()->insert_id;

	        	$referrer = new Referrer;
				$referrer->person_id = $person_id;
				$referrer->organization = $request->organization;
		    	$referrer->organization_type = $request->organization_type;
		    	$referrer->company_referrer = $request->company_referrer;
				$referrer->save();
				DB::commit();
				return response()->json(['success' => true, 'message' => 'Referrer has been added successfully']);
				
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
		$request->type = 'referrer';
		$referrer = Referrer::find($id);
		if($referrer){
			$request->referrer = true;
			$person = new PersonController();
			$person_controller_response = $person->update($request, $referrer->person_id);
			if($person_controller_response->getData()->success == true){
				$referrer->organization = $request->organization;
		    	$referrer->company_referrer = $request->company_referrer;
		    	$referrer->organization_type = $request->organization_type;
		    	$referrer->save();
				
				if ( $request->has('password') && $request->password != "" ) {
					$user = User::where(['person_id' => $referrer->person_id, 'user_role_id' => 5])->first();
					$user->password = Hash::make($request->password);
					$user->save();
				}
				
				return response()->json(['success' => true, 'message' => 'Referrer has been updated successfully']);
				
			}else{
				return $person_controller_response;
			}

		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
		
	}
	
	public function update_referrer_status(Request $request, $id){
		$referrer = Referrer::find($id);
		if($referrer){
			$person = new PersonController();
			$person_controller_response = $person->update_status($request, $referrer->person_id);
			if($person_controller_response->getData()->success == true){
				return response()->json(['success' => true, 'message' => 'Referrer status has been updated successfully']);
			}else{
				return $person_controller_response;
			}
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
		
	}

	public function delete($id){
		$person = Person::find($id);
		if($person){
			try{
				DB::beginTransaction();
				$person->referrer()->delete();
				$person->user()->delete();
				$person->deleted_by = Auth::user()->id;
				$person->save();
				$person->delete();
				DB::commit();
				return response()->json(['success' => true, 'code' => '200', 'message' => 'Referrer has been deleted successfully']);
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

	public function referrer_options(){
		$referrers = Referrer::with('person')->orderBy('referrers.created_at','DESC')->get(['id', 'person_id', 'organization','company_referrer']);
		$referrer_arr = [];
		$company_referrers = [];
		$i = 0;
		$i2 = 0;
		foreach ($referrers as $key => $referrer) {
			$referrer_arr[$i]['id'] = $referrer->id;
			$referrer_arr[$i]['text'] = ucfirst($referrer->person->first_name).' '.ucfirst($referrer->person->last_name).' - '.$referrer->person->phone. ' ('.$referrer->organization.')';
			$i++;
			if($referrer->company_referrer == 1){
				$company_referrers[$i2]['id'] = $referrer->id;
				$company_referrers[$i2]['text'] = ucfirst($referrer->person->first_name).' '.ucfirst($referrer->person->last_name).' - '.$referrer->person->phone. ' ('.$referrer->organization.')';
				$i2++;				
			}
		}
		array_multisort(array_column($referrer_arr, 'text'), SORT_ASC, $referrer_arr);
		return response()->json(['referrers' => $referrer_arr, 'company_referrers' => $company_referrers]);
	}

	public function dashboard_statistics(){
		$id = Auth::user()->person->referrer->id;
		$arr['received'] = ParcelReceiver::where('referrer_id', $id)->where('status', 1)/*->get()->toArray()*/->count();
		$arr['noanswer'] = ParcelReceiver::where('referrer_id', $id)->where('status', 2)/*->get()->toArray()*/->count();
		return response()->json($arr);
	}


	public function export( $data ){
		//echo "<pre>";print_r($data);exit;
		
		$columns = array('Referrer First Name', 'Referrer Last Name', 'Email', 'Phone', 'Postcode', 'Address', 'Organisation', 'Type of Organisation', 'Total Client Referrered', 'Registration Date');
		$result = [];
		foreach ($data as $key => $row) {
			$result[] = [ucfirst($row['person']['first_name']), ucfirst($row['person']['last_name']), $row['person']['email'], $row['person']['phone'], strtoupper($row['person']['postcode']), $row['person']['line1'].' '.$row['person']['line2'], ucfirst($row['organization']), $row['organization_type'], $row['receivers_count'], $row['created_at'] ];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}
}