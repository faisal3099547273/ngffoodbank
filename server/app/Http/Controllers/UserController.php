<?php

namespace App\Http\Controllers;

use Validator;
use App\User;
use App\Person;
use App\UserRole;
use App\Company;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Builder;
use Tymon\JWTAuth\JWTAuth;
use Auth;
use Illuminate\Support\Facades\Mail;
use App\Mail\ReferrerStatusMail;
class UserController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){

		if($request->has('term')  && $request->term != '' ){
			$term = trim($request->term);	
			$query = User::with(['person:id,title,first_name,last_name,email,phone,postcode,city,line1,line2', 'role'])->has('person')->where('user_role_id', '!=', 1)->whereHas('role',function($q) use ($term){
				$q->where('title', 'LIKE', '%' . $term . '%');
			})->orWhere('username', 'like', '%'.$term.'%')
			->orderBy('users.created_at','DESC')
			->paginate( env('PAGINATE_LENGTH') );

			return response()->json($query);
		}

		else{
	
			$query = User::with(['person:id,title,first_name,last_name,email,phone,postcode,city,line1,line2', 'role'])->has('person')->where('user_role_id', '!=', 1);

	        if($request->has('username') && $request->username != '') {
				$query = $query->where('username', 'LIKE', '%' . trim($request->username) . '%');
			}

			if($request->has('user_role_id') && $request->user_role_id != '') {
				$query = $query->where('user_role_id', trim($request->user_role_id));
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

			if($request->has('city') && $request->city != '') {
				$query = $query->whereHas('person', function (Builder $query) use ($request) {
				    $query = $query->where('persons.city', 'LIKE', '%' . trim($request->city) . '%');
				});
			}

			if($request->has('status') && $request->status != '') {
				$query = $query->where('status', trim($request->status));
			}
			
			$query = $query->orderBy('users.created_at','DESC');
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
		$user = User::with(['person', 'role'])->find($id);
		return response()->json($user);
	}

	public function store(Request $request){
		$this->validate($request, [
            'person_id' => 'required|unique:users,person_id,NULL,id,deleted_at,NULL',
			'user_role_id' => 'required',
			'username' => 'required|unique:users,username,NULL,id,deleted_at,NULL',
			'password' => 'required|min:6|required_with:confirm_password|same:confirm_password',
			'confirm_password' => 'required|min:6'
        ]);
 
		$user = new User;
    	$user->username = $request->username;
    	$user->person_id = $request->person_id;
    	$user->user_role_id = $request->user_role_id;
    	$user->status = $request->status;
		$user->api_token = str_random(60);
		$user->password = Hash::make($request->password);
		$user->save();
		if($user->status == 1 ){
			$person = Person::find($request->person_id);
			$company = Company::first();
			$companyname = ($company && $company->name != '')?$company->name:'Foodbank';
			$companyphone = ($company && $company->phone != '')?$company->phone:'...';
			$data =  [ 'first_name' => ucfirst($person->first_name), 'last_name' => ucfirst($person->last_name), 'company' => ucfirst($companyname), 'phone' => $companyphone ];

			Mail::to($person->email)->send(new ReferrerStatusMail($data));
		}
		return response()->json(['success' => true, 'message' => 'Staff has been added successfully']);
	}

	public function update(Request $request, $id){
		$this->validate($request, [
			'username' => 'required|unique:users,username,'.$id.',id,deleted_at,NULL',
			'password' => 'min:6|required_with:confirm_password|same:confirm_password',
			'confirm_password' => 'min:6'

        ]);
		$user = User::find($id);
		$user_status = $user->status;
		if($user){
			$user->username = $request->username;
	    	$user->user_role_id = $request->user_role_id;
	    	$user->status = $request->status;
	    	if ( $request->has('password') && $request->password != "" ) {
	    		$user->password = Hash::make($request->password);
			}
			$user->save();
			if($user_status == 0 && $request->status == 1 ){
				$company = Company::first();
				$companyname = ($company && $company->name != '')?$company->name:'Foodbank';
				$companyphone = ($company && $company->phone != '')?$company->phone:'...';
				$data =  [ 'first_name' => ucfirst($user->person->first_name), 'last_name' => ucfirst($user->person->last_name), 'company' => ucfirst($companyname), 'phone' => $companyphone ];

				Mail::to($user->person->email)->send(new ReferrerStatusMail($data));
			}
			return response()->json(['success' => true, 'message' => 'Staff has been updated successfully']);
		}
		else{
			return response()->json(['success' => true, 'message' => 'Something wrong with server please try again!']);
		}
    	
	}

	public function delete($id){
		$user = User::find($id);
		if($user){
			$user->deleted_by = Auth::user()->id;
			$user->save();
			$user->delete();
			return response()->json(['success' => true, 'message' => 'User account has been deleted successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}
	
	public function export( $data ){
		//echo "<pre>";print_r($data);exit;
		
		$columns = array('First Name', 'Last Name', 'Email', 'Username', 'Role', 'Phone', 'Line 1', 'Line 2', 'Postcode', 'City');
		$result = [];
		foreach ($data as $key => $row) {
			$result[] = [ ucfirst($row['person']['first_name']), ucfirst($row['person']['last_name']), $row['person']['email'], $row['username'], $row['role']['title'], $row['person']['phone'], $row['person']['line1'], $row['person']['line2'], strtoupper($row['person']['postcode']), $row['person']['city'] ];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}

	public function change_password(Request $request){
		$this->validate($request, [
			'current_password' => 'required',
			'password' => 'required|min:6|required_with:confirm_password|same:confirm_password',
			'confirm_password' => 'required|min:6'
        ]);
       	$user = Auth::user();
        $user = User::where('id', $user->id)->first();
        if(Hash::check($request->current_password, $user->password)) {
        	$user->password = Hash::make($request->password);
        	$user->save();
	        return response()->json(['success' => true, 'message' => 'Password changed']);
    	}
    	else{
    		return response()->json(['success' => false, 'message' => 'Current Password invalid']);
    	}
       
	}

	public function user_options(Request $request){
		$query = User::with('person:id,title,first_name,last_name,phone,email,type', 'role');

		$query = $query->whereHas('person', function (Builder $query) use ($request) {
		    $query = $query->whereIn('persons.type', array('employee', 'volunteer', 'administrator'));
		});
		$query = $query->whereHas('role', function (Builder $query) use ($request) {
		    $query = $query->whereNotIn('id', [1]);
		});
		$query = $query->get();
		$i = 0;
		$user_arr = [];
		$user_arr[$i]['id'] = '';
		$user_arr[$i]['text'] = '--- Please Select ---';
		foreach ($query as $key => $user) {
			$i++;
			$user_arr[$i]['id'] = $user->id;
			//$user_arr[$i]['text'] = $user->person->first_name.' '.$user->person->last_name;
			$user_arr[$i]['text'] = ucfirst($user->person->first_name).' '.ucfirst($user->person->last_name).' ('.$user->role->title.')';	
		}
		return response()->json($user_arr);

			
	}

}
