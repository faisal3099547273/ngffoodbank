<?php

namespace App\Http\Controllers;

use Validator;
use App\Unit;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Auth;

class UnitController extends Controller
{
    public function __construct(){}
    
	public function index(){
		$units = Unit::all();
		return response()->json($units);

	}
	
	public function edit($id){
		$units = Unit::find($id);
		return response()->json($units);
	}
	
	public function store(Request $request){
		$this->validate($request, [
            'title' => 'required'
        ]);
    	$unit = new Unit;
		$unit->title = $request->title;
		$unit->save();

		$master_unit = Unit::on('mysql2')->where('title', '=', $request->title)->first();
		if(!$master_unit){
			$master_unit = new Unit;
			$master_unit->setConnection('mysql2');
			$master_unit->title = $request->title;
			$master_unit->save();
		}
		return response()->json(['success' => true, 'message' => 'Unit has been added successfully']);	
		
	}
	
	public function update(Request $request, $id){
		$this->validate($request, [
            'title' => 'required'
        ]);
    	$unit = Unit::find($id);
		$unit->title = $request->title;
		$unit->save();
		return response()->json(['success' => true, 'message' => 'Unit has been updated successfully']);
	}
	
	public function delete($id){
		$unit = Unit::find($id);
		if($unit){
			$unit->deleted_by = Auth::user()->id;
			$unit->save();
			$unit->delete();
			return response()->json(['success' => true, 'message' => 'Unit has been deleted successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}
}
