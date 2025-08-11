<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\DB;
use Validator;
use App\User;
use App\Person;
use App\Company;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Auth;
use Illuminate\Support\Facades\Mail;
use App\Mail\ReferrerStatusMail;

class PersonController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){
		if($request->has('term') && $request->term != ''){
			$term = trim($request->term);
			$persons = Person::with(['company'])->where('type', 'employee')->where('type', 'volunteer')
				->orWhere('first_name', 'like', '%'.trim($term).'%')
				->orWhere('last_name', 'like', '%'.trim($term).'%')
				->orWhere('email', encryption(trim($term)))
				->orWhere('phone', encryption(trim($term)))
				->orWhere('postcode', encryption($term))
				->orWhere('city', 'like', '%'.trim($term).'%')
				->orWhere('type', 'like', '%'.trim($term).'%')
				->orderBy('persons.created_at','DESC')
				->paginate( env('PAGINATE_LENGTH'), ['id','title','first_name', 'last_name', 'email', 'phone', 'postcode', 'city', 'type'] );
			return response()->json($persons);
		}else{
			$persons = Person::with(['company'])
			->where('type', 'employee')
			->orWhere('type', 'volunteer')
			->orderBy('persons.created_at','DESC')
			->paginate( env('PAGINATE_LENGTH'), ['id', 'title', 'first_name', 'last_name', 'email', 'phone', 'postcode', 'city', 'type'] );
			return response()->json($persons);
		}

	}
	
	public function edit($id){
		$persons = Person::with(['user', 'company'])->find($id);
		return response()->json($persons);
	}

	/*if($request->type == 'receiver' && ( $request->has('is_referrer_number') && $request->is_referrer_number != 'true' ) ){ !$request->has('is_referrer_number') || */
	
	public function store(Request $request){
		// return $request->dob;
		try{
		if(!$request->has('is_referrer_number')){
			$request->is_referrer_number = 'false';
		}

	    if( ($request->type !== 'referrer') && ($request->type !== 'receiver') ){
    		if( $request->is_referrer_number != 'true' ){
	    		$personphone = Person::where('phone', encryption($request->phone))->where('type', $request->type)->first();
	    		if($personphone){
	    			return response()->json(['success' => false, 'message' => 'This phone number is already associated with another user.']);
	    		}
    		}	
	    }

		if($request->type != 'receiver'){
			$personemail = Person::where('email', encryption($request->email))->where('type', $request->type)->first();
			if($personemail){
				return response()->json(['success' => false, 'message' => 'Email is already taken']);
			}
		}


		$this->validate($request, [
            'first_name' => 'required',
            'last_name' => 'required',
        ]);
		$email = $request->email;
		if($request->email != ''){
			$email = $request->email;
		}
		$person = new Person;
		$person->dob = $request->dob;
		$person->first_name = ucfirst($request->first_name);
		$person->last_name = ucfirst($request->last_name);
		$person->email = $email;
		$person->phone = $request->phone;
		if(( $request->has('is_referrer_number') && $request->is_referrer_number == 'true' ) ){
			$person->is_referrer_number = 1;
		}
		else{
			$person->is_referrer_number = 0;
		}
		if( $request->has('title') && $request->title != ''){
			$person->title = $request->title;
		}
		if( $request->referrer == '' || !$request->referrer ){
			$person->line1 = $request->line1;
			$person->line2 = $request->line2;
			// $request->postcode = preg_replace(' ', '', $request->postcode);
			$person->postcode = strtoupper($request->postcode);
			$person->city = $request->city;
		}
		$person->company_id = 1;
		$person->type = $request->type;
		$person->added_by = (Auth::check())?Auth::user()->person_id:0;
		$person->status = ($request->has('status'))?$request->status:1;
		$person->save();
		return response()->json(['success' => true, 'insert_id' => $person->id, 'data' => $person, 'code' => '200', 'message' => 'Staff has been added successfully']);
		
	} catch (\Exception $e) {
		return response()->json($e->getMessage());

	}
	}
	
	public function update(Request $request, $id){

		if(!$request->has('is_referrer_number')){
			$request->is_referrer_number = 'false';
		}
		if( ($request->type !== 'referrer') && ($request->type !== 'receiver') ){
    		//if( $request->is_referrer_number != 'true' ){
	    		$personphone = Person::where('id', '!=', $id)->where('phone', encryption($request->phone))->where('type', $request->type)->first();
	    		if($personphone){
	    			return response()->json(['success' => false, 'message' => 'Phone number is already taken']);
	    		}
    		//}	
	    }


		if($request->type != 'receiver'){
			if($request->email == ''){
				return response()->json(['success' => false, 'message' => 'Email field required']);
			}
			$personemail = Person::where('id', '!=', $id)->where('email', encryption($request->email))->where('type', $request->type)->first();
			if($personemail){
				return response()->json(['success' => false, 'message' => 'Email is already taken']);
			}
		}

		$this->validate($request, [
            'first_name' => 'required',
            'last_name' => 'required'/*,
            'phone' => 'required|unique:persons,phone,'.$id.',id,deleted_at,NULL',
            'email' => 'required|email'*/
        ]);

		$person = Person::find($id);
		if($person){
			$email = $request->email;
			if($request->email != ''){
				$email = $request->email;
			}
			$person->first_name = ucfirst($request->first_name);
			$person->last_name = ucfirst($request->last_name);
			$person->email = $email;
			$person->phone = $request->phone;

			if($request->type == 'receiver' && $request->has('is_referrer_number') && ($request->is_referrer_number == 'true' || $request->is_referrer_number == 1)){
				$person->is_referrer_number = 1;
			}else{
				$person->is_referrer_number = 0;
			}

			if( $request->has('title') && $request->title != '' ){
				$person->title = $request->title;
			}
			if( $request->referrer == '' || !$request->referrer ){
				$person->line1 = $request->line1;
				$person->line2 = $request->line2;
				$person->postcode = strtoupper($request->postcode);
				$person->city = $request->city;
			}
			$person->save();
			return response()->json(['success' => true, 'code' => '200', 'message' => 'Staff has been updated successfully']);
		}else{
			return response()->json(['success' => true, 'code' => '204', 'message' => 'Something wrong with server please try again!']);
		}		
	}

	public function update_status(Request $request, $id){
		$this->validate($request, [
            'status' => 'required'
        ]);


		$person = Person::find($id);
		if($person){
			$person->status = $request->status;
			$person->save();
			if($request->has('user_id')){
				$user = User::find($person->user->id);
				$statusN = $request->status;
				if($request->status == 2){
					$statusN = 0;
				}else{
					$statusN = $request->status;
				}
				$user->status = $statusN;
				$user->save();

				$company = Company::first();
					$companyname = ($company && $company->name != '')?$company->name:'Foodbank';
					$companyphone = ($company && $company->phone != '')?$company->phone:'...';
					$data =  [ 'first_name' => ucfirst($person->first_name), 'last_name' => ucfirst($person->last_name), 'company' => ucfirst($companyname), 'phone' => $companyphone ];

				Mail::to($person->email)->send(new ReferrerStatusMail($data));
			}
			return response()->json(['success' => true, 'code' => '200', 'message' => 'Status has been updated successfully']);
		}else{
			return response()->json(['success' => true, 'code' => '204', 'message' => 'Something wrong with server please try again!']);
		}		
	}

	public function delete($id){
		$person = Person::find($id);
		if($person){
			$user = User::find($person->id);
			if($user){
				$user->delete();
			}
			$person->deleted_by = Auth::user()->id;
			$person->save();
			$person->delete();
			return response()->json(['success' => true, 'code' => '200', 'message' => 'Staff has been deleted successfully']);
		}
		else{
			return response()->json(['success' => false, 'code' => '204', 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function list_staff_member($type){
		//$persons = Person::doesntHave('user')->whereIn('type', ['employee', 'volunteer'])->get();
		$persons = Person::doesntHave('user')->where('type', $type)->get();
		$person_arr = [];
		$i = 0;
		foreach ($persons as $key => $person) {
			$person_arr[$i]['id'] = $person->id;
			$person_arr[$i]['text'] = ucfirst($person->first_name).' '.ucfirst($person->last_name).' - '.$person->phone;
			$i++;
		}
		return response()->json($person_arr);

	}
}
