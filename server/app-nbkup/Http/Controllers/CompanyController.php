<?php

namespace App\Http\Controllers;

use Validator;
use App\Company;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Auth;

class CompanyController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){
		if($request->has('term')){
			$company = Company::orderBy('companies.created_at','DESC')->where('company_name', 'like', '%'.trim($request->term).'%')
			->orWhere('email', encryption($request->term))
			->orWhere('phone', encryption($request->term))
			->orWhere('address', 'like', '%'.trim($request->term).'%')
			->orWhere('package', 'like', '%'.trim($request->term).'%')
			->paginate( env('PAGINATE_LENGTH') );
			return response()->json($company);
		}
		else{
			$company = Company::orderBy('companies.created_at','DESC')->paginate( env('PAGINATE_LENGTH') );
			return response()->json($company);
		}
		
	}
	
	public function edit($id){
		$company = Company::find($id);
		return response()->json($company);
	}
	
	public function store(Request $request){
		$this->validate($request, [
            'company_name' => 'required',
            'package' => 'required',
            'email' => 'required|email|unique:companies',
            'logo' => 'image|mimes:jpeg,png,jpg,gif,svg|max:2048'
        ]);

        $company = new Company;
		$company->company_name = ucfirst($request->company_name);
		$company->package = $request->package;
		$company->email = $request->email;
		$company->phone = $request->phone;
		$company->max_referral_service_limit = $request->max_referral_service_limit;
		$company->schedule_type = $request->schedule_type;
		$company->receiver_form = $request->receiver_form;
		$company->address = $request->address;
		if ($files = $request->file('logo')) {
		   $destinationPath = 'images/logos';
		   $companylogo = date('YmdHis') . "." . $files->getClientOriginalExtension();
		   $files->move($destinationPath, $companylogo);
		   $company->logo = $destinationPath.'/'. $companylogo;
		}
		$company->save();
		return response()->json(['success' => true, 'message' => 'Company has been added successfully']);
		
	}
	
	public function update(Request $request, $id){
		$this->validate($request, [
            'company_name' => 'required',
            'package' => 'required',
            'email' => 'required|email|unique:companies,email,'.$id,
        ]);

		if ( $request->file('logo') ) {
			$this->validate($request, [
	            'logo' => 'image|mimes:jpeg,png,jpg,gif,svg|max:2048'
	        ]);
		}

		$company = Company::find($id);
		$company->company_name = ucfirst($request->company_name);
		$company->package = $request->package;
		$company->email = $request->email;
		$company->phone = $request->phone;
		$company->max_referral_service_limit = $request->max_referral_service_limit;
		$company->schedule_type = $request->schedule_type;
		$company->receiver_form = $request->receiver_form;
		$company->address = $request->address;
		if ($files = $request->file('logo')) {
           $destinationPath = 'images/logos';
           $companylogo = date('YmdHis') . "." . $files->getClientOriginalExtension();
           $files->move($destinationPath, $companylogo);
           $company->logo = $destinationPath.'/'. $companylogo;
        }
		$company->save();
		return response()->json(['success' => true, 'message' => 'Company has been updated successfully']);
		
	}
	
	public function delete($id){
		$company = Company::find($id);
		if($company){
			$company->deleted_by = Auth::user()->id;
			$company->save();
			$company->delete();
			return response()->json(['success' => true, 'message' => 'Company has been deleted successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function companysettings(){
		$company = Company::first();
		return response()->json($company);
	}
}
