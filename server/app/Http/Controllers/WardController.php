<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Validator;
use Illuminate\Http\Request;
use App\Ward;



class WardController extends Controller
{
	protected $notificationController;
	protected $personController;
	public function __construct(PersonController $personController, NotificationController $notificationController)
	{
		$this->notificationController = $notificationController;
		$this->personController = $personController;
	}
	

	public function index(Request $request){

		try {
			if(isset($request->term)){
				// $date = date('Y-m-d');
				// if($request->term){
				// 	$date = $request->term;
				// }
				$query =  Ward::orderBy('title')->paginate(env('PAGINATE_LENGTH'));
			}else{
				$query =  Ward::orderBy('title')->paginate(env('PAGINATE_LENGTH'));
			}
				// $query = $query->paginate(env('PAGINATE_LENGTH'));
				
				return response()->json($query);
			} catch (\Exception $e) {
				return response()->json($e->getMessage());

			}

			
	}

	public function store(Request $request){

		try {

			$data = Ward::where('title',ucfirst($request->title))->first();

			if($data){
				return response()->json(['success' => false,  'message' => 'This ward already exist!']); 
			}
			$ward = new Ward();
			$ward->title = ucfirst($request->title);
			$ward->save();
		    return response()->json(['success' => true,  'message' => 'Ward successfully Added']); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }
	}

	public function edit($id){

		$data = Ward::where('id',$id)->first();
		return response()->json(['success' => true, 'data' => $data,  'message' => 'Ward successfully Added']);
	}
	public function update(Request $request,$id){

		try {

			$data = Ward::where('title',ucfirst($request->title))->where('id',$request->id)->first();

			if($data){
				return response()->json(['success' => false,  'message' => 'This ward already exist!']); 
			}
			$ward = Ward::find($id);
			$ward->title = ucfirst($request->title);
			$ward->save();
		    return response()->json(['success' => true,  'message' => 'Ward successfully updated']); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }
	}
	public function delete($id){
		try {

			$checkIn = Ward::where('id',$id)->delete();
			
			return response()->json(['success' => true,  'message' => 'Ward successfully deleted']); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }
	}
	
}
