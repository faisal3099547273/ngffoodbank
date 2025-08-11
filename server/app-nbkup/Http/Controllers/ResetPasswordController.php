<?php

namespace App\Http\Controllers;

use Validator;
use App\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Mail\SendMail;

class ResetPasswordController extends Controller
{
    public function __construct(){

    }
    
	public function index(Request $request){
		$this->validate($request, [
            'reset_token' => 'required',
            'password' => 'required|min:6|required_with:confirm_password|same:confirm_password',
			'confirm_password' => 'required|min:6'
        ]);
        

		$user = User::where('forgotpass_token', $request->reset_token)->first();
		if($user){
			if($user->is_pass_link_expired == 1){
				return response()->json(['success' => false, 'message' => 'Reset link expired']);
			}else{
				$current_date_plus = date("Y-m-d H:i:s", strtotime("+1 day"));
				if($user->forgotpass_token_at > $current_date_plus){
					return response()->json(['success' => false, 'message' => 'Reset link expired']);
				}
				else{
					$user->password = Hash::make($request->password);
					$user->is_pass_link_expired = 1;
					$user->save();
					return response()->json(['success' => true, 'message' => 'Password reset please login with new password']);
				}
				
			}
			
		}
		else{
			return response()->json(['success' => false, 'message' => 'User not exists']);
		}
	}

	public function check_token_expiry(Request $request){
		$this->validate($request, [
            'reset_token' => 'required'
        ]);
        

		$user = User::where('forgotpass_token', $request->reset_token)->first();
		if($user){
			if($user->is_pass_link_expired == 1){
				return response()->json(['success' => false, 'message' => 'Reset link expired']);
			}else{
				$current_date_plus = date("Y-m-d H:i:s", strtotime("+1 day"));
				if($user->forgotpass_token_at > $current_date_plus){
					return response()->json(['success' => false, 'message' => 'Reset link expired']);
				}
				else{
					return response()->json(['success' => true, 'message' => 'Token valid']);
				}
				
			}
			
		}
		else{
			return response()->json(['success' => false, 'message' => 'Token does not exists']);
		}
	}
}
