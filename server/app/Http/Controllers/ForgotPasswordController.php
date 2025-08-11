<?php

namespace App\Http\Controllers;

use Validator;
use App\User;
use App\Company;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Mail\SendMail;

class ForgotPasswordController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){
		$this->validate($request, [
            'email' => 'required|email'
        ]);
        $user = User::with(['person:id,first_name,last_name,company_id'])->has('person')->where('username', $request->email)->first();
		//$user = User::where('username', $request->email)->first();
		if($user){
			$company = Company::find($user->person->company_id)->first();
			$token = $user->id.''.str_random(56);
			$data = array(
                'name'      =>  ucfirst($user->person->first_name).' '.ucfirst($user->person->last_name),
                'email'      =>  $user->username,
                'reset_link'   =>   config('app.url').'/reset-password/'.$token,
				'company' => $company
            );

         	Mail::to($request->email)->send(new SendMail($data));
			$user->forgotpass_token = $token;
			$user->forgotpass_token_at = date('Y-m-d H:i:s');
			$user->is_pass_link_expired = 0;
			$user->save();
			return response()->json(['success' => true, 'message' => 'Reset link sent to provided email']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Email not found']);
		}
	}
}
