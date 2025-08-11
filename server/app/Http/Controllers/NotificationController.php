<?php

namespace App\Http\Controllers;

use Validator;
use App\Notification;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class NotificationController extends Controller
{
    public function __construct(){}

    public function index(Request $request){

    	if($request->has('term')){
			$notifications = Notification::where('title', 'like', '%'.trim($request->term).'%')
			->orderBy('created_at','DESC')
			->paginate( env('PAGINATE_LENGTH') );
			return response()->json($notifications);
		}
		else{
			$notifications = Notification::orderBy('created_at','DESC')->paginate( env('PAGINATE_LENGTH') );
			//$this->update_notification_status();
			return response()->json($notifications, 200, [], JSON_PRETTY_PRINT);
		}
	}
	
    public function latest_notification(){

    	$total_notifications = Notification::where('status', 0)->orderBy('created_at', 'desc')->get();
		return response()->json($total_notifications);
			
	}
	
    public function update_notification_status($id){
		Notification::where("id", $id)->update(['status'=> 1]);
		return response()->json(['success' => true, 'code' => '200', 'message' => 'Notification status has been updated successfully']);
	}
	
	
	public function store(Request $request){
		$this->validate($request, [
            'title' => 'required'
        ]);

    	$notification = new Notification;
		$notification->title = $request->title;
		$notification->link = ($request->has('link')?$request->link:'');
		$notification->save();
		
		return response()->json(['success' => true, 'id' => $notification->id, 'message' => 'Notification has been added successfully']);
		
	}

	public function destroy($id){

		Notification::findOrFail($id)->delete();
        return response()->json(['message' => 'Notification deleted']);

	}

	public function bulkDelete(Request $request){
		// return $request->all();
	Notification::whereIn('id', $request->ids)->delete();
	return response()->json(['message' => 'Selected notifications deleted']);
	}
	
}
