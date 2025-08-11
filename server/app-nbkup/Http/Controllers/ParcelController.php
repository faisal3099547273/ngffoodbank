<?php

namespace App\Http\Controllers;

use Validator;
use App\Parcel;
use App\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\JWTAuth;
use Auth;

class ParcelController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){
		$parcels = Parcel::where('type', 'pre-defined');
		if( !$request->has('options') ){
			$parcels = $parcels->orderBy('parcels.created_at','DESC')->with('user')->paginate( env('PAGINATE_LENGTH') );
		}else{
			$parcels = $parcels->get();
		}
		return response()->json($parcels);

	}
	
	public function edit($id){
		$parcel = Parcel::with('items')->find($id);
		return response()->json($parcel);
	}
	
	public function store(Request $request){
		$validator = Validator::make($request->all(), [
            'title' => 'required'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()]);
        }else{
			$user = Auth::user();
			$parcel = new Parcel;
			$parcel->user_id = $user->id;
			$parcel->title = $request->title;
			$parcel->type = 'pre-defined';
			$parcel->total_parcels = 1;
			$parcel->save();

			$items = $request->items;
			foreach ($items as $key => $item) {
				$item_id_array[$item['id']] = ['quantity' => $item['quantity']];
			}
			$parcel->items()->attach($item_id_array);
			return response()->json(['success' => true, 'message' => 'Parcel has been added successfully']);
		
		}
		
	}
	
	public function update(Request $request, $id){
		$validator = Validator::make($request->all(), [
            'title' => 'required'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()]);
        }else{
        	$parcel = Parcel::find($id);
        	if($parcel){
				$parcel->title = $request->title;
				$parcel->save();
				
				$items = $request->items;
				foreach ($items as $key => $item) {
					$item_id_array[$item['id']] = ['quantity' => $item['pivot']['quantity']];
				}
				$parcel->items()->sync($item_id_array);
				
				return response()->json(['success' => true, 'message' => 'Parcel has been updated successfully']);
        	}
        	else{
        		return response()->json(['success' => false, 'message' => 'Parcel not found']);
        	}
			
		}
	}
	
	public function delete($id){
		$parcel = Parcel::find($id);
		if($parcel){
			$parcel->deleted_by = Auth::user()->id;
			$parcel->save();
			$parcel->delete();
			return response()->json(['success' => true, 'message' => 'Parcel has been deleted successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function parcel_options(){
		$parcels = Parcel::with('user')->where('type', 'pre-defined')->orderBy('parcels.created_at','DESC')->get();
		$parcel_arr = [];
		$i = 0;
		$parcel_arr[$i]['id'] = '';
		$parcel_arr[$i]['text'] = '--- Please Select ---';
		foreach ($parcels as $key => $parcel) {
			$i++;
			$parcel_arr[$i]['id'] = $parcel->id;
			$parcel_arr[$i]['text'] = $parcel->title;
			
		}
		return response()->json($parcel_arr);
	}

	public function get_stock_quantity($id){
		$parcel = Parcel::find($id);
		if($parcel){
			$items = $parcel->items;
			$item_stock = [];
			foreach ($items as $key => $item) {
			    $qty = round($item->total_stock/$item->pivot->quantity);
			    if($qty > 0){
				    $item_stock[] = $qty;
			    } else {
		            return response()->json(['success' => true, 'parcel_stock' => 0]);
			    }
			}
			$parcel_stock = min($item_stock);
			return response()->json(['success' => true, 'parcel_stock' => $parcel_stock]);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Parcel not found']);
		}
		
	}

}

