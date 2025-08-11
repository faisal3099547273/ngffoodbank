<?php

namespace App\Http\Controllers;

use Validator;
use App\UserRole;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserRoleController extends Controller
{
    public function __construct(){}
    
	public function index(){
		$role = UserRole::where('id', '!=', 1)->get();
		return response()->json($role);

	}
	
	public function edit($id){
		$role = UserRole::find($id);
		return response()->json($role);
	}
	
	public function store(Request $request){
		$validator = Validator::make($request->all(), [
            'title' => 'required|min:3',
            
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()]);
        }else{
        	$role = new UserRole;
			$role->title = $request->title;
			$role->save();
			return response()->json(['success' => true, 'message' => 'Data successfully added']);
		}
		
	}
	
	public function update(Request $request, $id){
		$validator = Validator::make($request->all(), [
            'title' => 'required|min:3',
            
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()]);
        }
        else{
			$role = UserRole::find($id);
			
			$role->title = $request->title;
			$role->save();
			return response()->json(['success' => true, 'message' => 'Data successfully updated']);
		}
	}
	
	public function delete($id){
		$role = UserRole::find($id);
		if($role){
			$role->delete();
			return response()->json(['success' => true, 'message' => 'Data successfully deleted']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Data not found or not deleted']);
		}
	}

	public function capabilities(Request $request, $id){
		$role = UserRole::find($id);
		$role->capabilities = json_encode($request->capabilities);
		$role->save();
		return response()->json(['success' => true, 'message' => 'Role capabilities has been updated successfully']);
	}
}
