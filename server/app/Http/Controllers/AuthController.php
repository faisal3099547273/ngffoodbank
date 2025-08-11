<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\PersonController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Tymon\JWTAuth\JWTAuth;
use App\Referrer;
use App\Person;
use App\User;
use App\Notification;
use App\Company;
use Auth;

use Illuminate\Support\Facades\Mail;
use App\Mail\ReferrerRegisterationMail;
use App\Mail\ReferrerAdminMail;
class AuthController extends Controller
{
    protected $jwt;
	protected $personController; 
	protected $userController; 
	protected $notificationController; 
	
    public function __construct(JWTAuth $jwt, PersonController $personController, UserController $userController, NotificationController $notificationController)
    {
        $this->jwt = $jwt;
        $this->personController = $personController;
        $this->userController = $userController;
        $this->notificationController = $notificationController;
    }
	
	public function login(Request $request){

		$this->validate($request, [
            'username'    => 'required|max:255',
            'password' => 'required',
        ]);
		try {
			if (! $token = $this->jwt->attempt(['username' => $request->input('username'), 'password' => $request->input('password'), 'status' => 1])) {           
			   return response()->json(['user_not_found'], 404);
            }
			
        } catch (\Tymon\JWTAuth\Exceptions\TokenExpiredException $e) {

            return response()->json(['token_expired'], 500);

        } catch (\Tymon\JWTAuth\Exceptions\TokenInvalidException $e) {

            return response()->json(['token_invalid'], 500);

        } catch (\Tymon\JWTAuth\Exceptions\JWTException $e) {

            return response()->json(['token_absent' => $e->getMessage()], 500);

        }
		
		if(Auth::user()->person->status == 0 || Auth::user()->person->status == 2){
			return response()->json(['success' => false, 'message' => 'Sorry you can not login from system. Please contact with administrator'], 401);
		}
		//$roleID = Auth::user()->user_role_id;
		
		//return response()->json(compact('userInfo'), 200, [], JSON_PRETTY_PRINT);
		return response()->json(compact('token'), 200, [], JSON_PRETTY_PRINT);
	}
	
	public function register(Request $request){
		$request->merge(["type" => 'referrer', "status" => 0]);
		try{
			DB::beginTransaction();
			//$person = new PersonController();
			$request->referrer = true;
			$person_controller_response = $this->personController->store($request);
			if($person_controller_response->getData()->success == true){
				$person_id = $person_controller_response->getData()->insert_id;
	        	$referrer = new Referrer;
				$referrer->person_id = $person_id;
				$referrer->organization = $request->organization;
		    	$referrer->organization_type = $request->organization_type;
				$referrer->save();
				
				$request->merge(["person_id" => $person_id, "user_role_id" => 5, "username" => $request->email]);
				$user_controller_response = $this->userController->store($request);
				if($user_controller_response->getData()->success == true){
					$request->merge(['title' => 'New referrer <b>'.$request->first_name.' '.$request->last_name.'</b> has been registered', 'link' => 'referrers']);
					$request->first_name = ucfirst($request->first_name);
					$request->last_name = ucfirst($request->last_name);
					$this->notificationController->store( $request );
					DB::commit();
					$company = Company::first();
					$companyname = ($company && $company->name != '')?$company->name:'Foodbank';
					$companyphone = ($company && $company->phone != '')?$company->phone:'...';
					$data =  [ 'first_name' => ucfirst($referrer->person->first_name), 'last_name' => ucfirst($referrer->person->last_name), 'company' => ucfirst($companyname), 'phone' => $companyphone ];
					Mail::to($referrer->person->email)->send(new ReferrerRegisterationMail($data));
					
					$data =  [ 'first_name' => ucfirst($referrer->person->first_name), 'last_name' => ucfirst($referrer->person->last_name), 'referrer_org' => $referrer->organization, 'company' => ucfirst($companyname) ];
					Mail::to($company->email)->send(new ReferrerAdminMail($data));
					
					return response()->json(['success' => true, 'message' => 'Thank you for registration. Please wait for administrator approval']);
				}
				DB::rollback();
				return response()->json(['success' => false, 'message' => 'Something went wrong please try again.']);
			}else{
				return $person_controller_response;
			}
		}
		catch(\Exception $e){
			DB::rollback();
			return response()->json(['success' => false, 'message' => $e->getMessage() ]);
		}
	}


	
}
