<?php
namespace App\Http\Controllers;

use Validator;
use App\Donor;
use App\Person;
use App\Donation;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Auth;

class DonorController extends PersonController
{
    public function __construct(){}
    
	public function index(Request $request){
		try{
		if($request->has('term')  && $request->term != '' ){
			$term = trim($request->term);	
			$query = Donor::with('person:id,title,first_name,last_name,email,phone,postcode,city,line1,line2')->whereHas('person',function($q) use ($term){
				$q->where('first_name', 'LIKE', '%' . $term . '%')
				->orWhere('last_name', 'like', '%'.$term.'%')
				->orWhere('email', encryption($term))
				->orWhere('phone', encryption($term));
			})->orWhere('entity_type', 'like', '%'.$term.'%')
			->orWhere('organization', encryption($term))
			->orderBy('donors.created_at','DESC')
			->paginate( env('PAGINATE_LENGTH') );

			return response()->json($query);
		}
		else{
			$query = Donor::with('person:id,title,first_name,last_name,email,phone,postcode,city,line1,line2');

			if($request->has('entity_type') && $request->entity_type != '') {
				$query = $query->where('entity_type', 'LIKE', '%' . trim($request->entity_type) . '%');
			}

			if($request->has('from_date') && $request->from_date != '') {
				$query = $query->whereDate('created_at', '>=', $request->from_date );
			}

			if($request->has('to_date') && $request->to_date != '') {
				$query = $query->whereDate('created_at', '<=', $request->to_date );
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
				    $query = $query->where('persons.phone', encryption($request->phone) );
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

			$query = $query->orderBy('donors.created_at','DESC');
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
		catch(\Exception $e){
			return response()->json(['success' => false, 'message' => $e->getMessage() ]);
		}
	}
	
	public function edit($id){
		$donors = Donor::with('person')->find($id);
		return response()->json($donors);
	}
	
	public function store(Request $request){
		
		try{
		if($request->has('entity_type')	&& $request->entity_type == 'company'){
			$donor = Donor::where('organization', encryption($request->organization))->first();
			if($donor){
				return response()->json(['success' => false, 'message' => 'Organization already taken']);
			}
			$organization = $request->organization;
		}
		else{
			 $organization = '';
		}
		 $request->type = 'donor';

		

			DB::beginTransaction();
			$person = new PersonController();
			$person_controller_response = $person->store($request);
			if($person_controller_response->getData()->success == true){
				$person_id = $person_controller_response->getData()->insert_id;
	        	$donor = new Donor;
				$donor->person_id = $person_id;
				$donor->entity_type = $request->entity_type;
				$donor->organization = $organization;
				$donor->save();
				DB::commit();
				return response()->json(['success' => true, 'donor_id' => $donor->id ,'message' => 'Donor has been added successfully']);
				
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
		if($request->has('entity_type')	&& $request->entity_type == 'company'){
			$donor = Donor::where('id', '!=', $id)->where('organization', encryption($request->organization))->first();
			if($donor){
				return response()->json(['success' => false, 'message' => 'Organization already taken']);
			}
			$organization = $request->organization;
		}
		else{
			$organization = '';
		}
		$request->type = 'donor';
		$donor = Donor::find($id);
		if($donor){
			$person = new PersonController();
			$person_controller_response = $person->update($request, $donor->person_id);
			if($person_controller_response->getData()->success == true){
			$donor->entity_type = $request->entity_type;
			$donor->organization = $organization;
		    $donor->save();
				return response()->json(['success' => true, 'message' => 'Donor has been updated successfully']);
				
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
				$person->donor->donations()->delete();
				$person->donor()->delete();
				$person->deleted_by = Auth::user()->id;
				$person->save();
				$person->delete();
				DB::commit();
				return response()->json(['success' => true, 'code' => '200', 'message' => 'Donor has been deleted successfully']);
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

	public function donors(){
		$donors = Donor::with('person')->get();
		$donor_arr = [];
		$i = 0;
		foreach ($donors as $key => $donor) {
			if($donor->entity_type == 'company'){
				$donor_arr[$i]['id'] = $donor->id;
				$donor_arr[$i]['text'] = ucfirst($donor->person->first_name).' '.ucfirst($donor->person->last_name).' - '.$donor->person->phone.' ('.ucfirst($donor->organization).')';
			}
			else{
				$donor_arr[$i]['id'] = $donor->id;
				$donor_arr[$i]['text'] = ucfirst($donor->person->first_name).' '.ucfirst($donor->person->last_name).' - '.$donor->person->phone;
			}
			$i++;
		}
		return response()->json($donor_arr);
	}

	public function export( $data ){
		//echo "<pre>";print_r($data);exit;
		
		$columns = array('First Name','Last Name', 'Email', 'Phone', 'Organisation', 'Type', 'City', 'Postcode', 'Address');
		$result = [];
		foreach ($data as $key => $row) {
			$result[] = [ucfirst($row['person']['first_name']), ucfirst($row['person']['last_name']), $row['person']['email'], $row['person']['phone'], $row['organization'], ucfirst($row['entity_type']), $row['person']['city'], strtoupper($row['person']['postcode']), $row['person']['line1'].' '.$row['person']['line2'] ];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}
}
