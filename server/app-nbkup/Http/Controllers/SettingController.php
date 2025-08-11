<?php

namespace App\Http\Controllers;

use Validator;
use App\Company;
use App\Location;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class SettingController extends Controller
{
    public function __construct(){}
    
	public function index(){
		$setting = Company::find(1);
		return response()->json($setting);

	}
	
	public function update(Request $request){
		$this->validate($request, [
            'company_name' => 'required',
            'email' => 'required|email',
        ]);

		if ( $request->file('logo') ) {
			$this->validate($request, [
	            'logo' => 'image|mimes:jpeg,png,jpg,gif,svg|max:2048'
	        ]);
		}
		
		$company = Company::find(1);
		$company->company_name = ucfirst($request->company_name);
		$company->email = $request->email;
		$company->phone = $request->phone;
		$company->max_referral_service_limit = $request->max_referral_service_limit;
		$company->max_parcel_recevied = $request->max_parcel_recevied;
		$company->deliveryType = $request->deliveryType;
		$company->address = $request->address;
		if ($files = $request->file('logo')) {
           $destinationPath = 'images/logos';
           $companylogo = date('YmdHis') . "." . $files->getClientOriginalExtension();
           $files->move($destinationPath, $companylogo);
           $company->logo = $destinationPath.'/'. $companylogo;
        }
		$company->save();
		return response()->json(['success' => true, 'message' => 'Settings updated successfully. Please log in again for the changes to take effect.']);
		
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
	
	
}
