<?php
namespace App\Http\Controllers;

use App\CheckIn;
use Validator;
use App\Person;
use App\Receiver;
use App\Item;
use App\Parcel;
use App\ParcelReceiver;
use App\Company;
use App\Location;
use App\Schedule;
use App\ItemParcel;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Hash;
use Mike42\Escpos\Printer;
use Mike42\Escpos\PrintConnectors\WindowsPrintConnector;
use Tymon\JWTAuth\JWTAuth;
use Auth;
use Carbon\Carbon;

class DonationParcelController extends Controller
{
    public function __construct(){
    }
    
	public function index(Request $request){

		 $company = Company::first();
		$package_type = $company->schedule_package_type;
		if($request->has('term')  && $request->term != '' ){
			$term = trim($request->term);
			
			if($package_type == 'time' || $company->package == 'Full'){
				$query =  ParcelReceiver::with(['parcel.items:items.id,items.item_name', 'allreceiver.allperson:persons.id,persons.first_name,persons.last_name,email,phone,postcode,city,line1,line2','allreceiver.location'])->has('allreceiver')->whereHas('allreceiver.allperson',function($q) use ($term){
					$q->where('first_name', 'LIKE', '%' . $term . '%')
					->orWhere('last_name', 'like', '%'.$term.'%');
				})->orWhere('type', 'like', '%'.$term.'%')
				->orWhere('receipt_no', 'like', '%'.trim($term).'%');
			}else{
				$query =  ParcelReceiver::where('check_in_id',null)->with(['parcel.items:items.id,items.item_name', 'allreceiver.allperson:persons.id,persons.first_name,persons.last_name,email,phone,postcode,city,line1,line2','allreceiver.location'])->has('allreceiver')->whereHas('allreceiver.allperson',function($q) use ($term){
					$q->where('first_name', 'LIKE', '%' . $term . '%')
					->orWhere('last_name', 'like', '%'.$term.'%');
				})->orWhere('type', 'like', '%'.$term.'%')
				->orWhere('receipt_no', 'like', '%'.trim($term).'%');
			}
			
			if(  Auth::user()->user_role_id == 6 ){
				$query = $query->where('parcel_receiver.parcel_carrier', Auth::user()->id );
			}
		
			$query = $query->orderBy('parcel_receiver.created_at','DESC')
			->paginate( env('PAGINATE_LENGTH') );

			return response()->json($query);
		}
		else{
			$query = ParcelReceiver::with(['parcel.items:items.id,items.item_name', 'allreceiver.allperson:persons.id,persons.first_name,persons.last_name,email,phone,postcode,city,line1,line2','allreceiver.location'])->has('allreceiver');

			if($request->has('receiver_id') && $request->receiver_id != '') {
				$query = $query->where('receiver_id', $request->receiver_id);
			}
			
			if($package_type != 'time' && $company->package != 'Full'){
				
				$query = $query->where('check_in_id',null);
			}
			if($request->has('receiver_type') && $request->receiver_type != '') {
				$query = $query->whereHas('allreceiver', function (Builder $query) use ($request) {
				    $query = $query->where('receivers.receiver_type', $request->receiver_type);
				});
			}
			
			if($request->has('referrer_id') && $request->referrer_id != '' && $request->referrer_id != 'null') {
				$query = $query->where('referrer_id', $request->referrer_id);
			}


			if($request->has('from_date') && $request->from_date != '') {
				$query = $query->whereDate('created_at', '>=', date("Y-m-d", strtotime($request->from_date)) );
			}

			if($request->has('to_date') && $request->to_date != '') {
				$query = $query->whereDate('created_at', '<=', date("Y-m-d", strtotime($request->to_date)));
			}

			if(  Auth::user()->user_role_id == 6 ){
				$query = $query->where('parcel_receiver.parcel_carrier', Auth::user()->id );
			}
			$query = $query->orderBy('parcel_receiver.created_at','DESC');

			if( !$request->has('export') ){
					$query = $query->paginate( env('PAGINATE_LENGTH') );
			}else{
				$result = $query->get()->toArray();
				$response = $this->export( $result );
				return response()->json($response);exit;
			}
			return response()->json($query);
		}
		
	}

	/* public function report(Request $request){

			$query = ParcelReceiver::with(['schedule','parcel.items:items.id,items.item_name', 'receiver.person:persons.id,persons.first_name,persons.last_name,email,phone,postcode,city,line1,line2'])->where('status', 1);

			if($request->has('receiver_id') && $request->receiver_id != '') {
				$query = $query->where('receiver_id', $request->receiver_id);
			}

			if($request->has('status') && $request->status != '') {
				$query = $query->where('status', $request->status);
			}

			if($request->has('from_date') && $request->from_date != '') {
				$query = $query->whereDate('delivery_date', '>=', date("Y-m-d", strtotime($request->from_date)) );
			}

			if($request->has('to_date') && $request->to_date != '') {
				$query = $query->whereDate('delivery_date', '<=', date("Y-m-d", strtotime($request->to_date)));
			}


			//$query = $query->orderBy('parcel_receiver.created_at','DESC');
			if( !$request->has('export') ){
					$query = $query->paginate( env('PAGINATE_LENGTH') );
			}else{
				$result = $query->get()->toArray();
				$response = $this->export( $result );
				return response()->json($response);exit;
			}
			return response()->json($query);
		
		
	} */
	
	public function edit($id){
		$parcelreceiver = ParcelReceiver::with(['parcel.items', 'receiver.person','receiver.location'])->find($id);
		$locations = Location::get();
            
		// Determine the location associated with the receiver
		$selectedLocationId = $parcelreceiver->receiver->location_id ?? null;
		// Include location options and the selected location in the response
		$parcelreceiver->location_options = $locations->map(function ($location) use ($selectedLocationId) {
			return [
				'id' => $location->id,
				'text' => $location->location_name,
				'selected' => $location->id == $selectedLocationId,
			];
		})->toArray();
		if($parcelreceiver->individual_receivers != ''){

			$individual_receivers = explode(',', $parcelreceiver->individual_receivers);
			$individual_receivers_detail = array();
			if(!empty($individual_receivers)){
				foreach($individual_receivers as $val){
					$receiver = Receiver::with(['person', 'location'])->find($val);

					if($receiver){
						$individual_receivers_detail[] = $receiver;
					}
				}
				$parcelreceiver->individual_receivers_detail = $individual_receivers_detail;
			}
		}
		return response()->json($parcelreceiver);
	}
	
// public function edit($id){
//     $parcelreceiver = ParcelReceiver::with(['parcel.items', 'receiver.person', 'receiver.location'])->find($id);
    
//     if($parcelreceiver->individual_receivers != ''){
//         $individual_receivers = explode(',', $parcelreceiver->individual_receivers);
//         $individual_receivers_detail = array();
//         if(!empty($individual_receivers)){
// 			return response()->json("yes");exit();
//             foreach($individual_receivers as $val){
//                 $receiver = Receiver::with(['person', 'location'])->find($val);

//                 if($receiver){
//                     $individual_receivers_detail[] = $receiver;
//                 } 
//             }
            
//             // Fetch the list of locations
//             $locations = Location::get();
            
//             // Determine the location associated with the receiver
//             $selectedLocationId = $parcelreceiver->receiver->location_id ?? null;
//             // Include location options and the selected location in the response
//             $parcelreceiver->individual_receivers_detail = $individual_receivers_detail;
//             $parcelreceiver->location_options = $locations->map(function ($location) use ($selectedLocationId) {
//                 return [
//                     'id' => $location->id,
//                     'text' => $location->location_name . ' ' . $location->place,
//                     'selected' => $location->id == $selectedLocationId,
//                 ];
//             })->toArray();
//         }
//     }

//     return response()->json($parcelreceiver);
// }

	public function store(Request $request){
		
		// return $request->all();
		
		try {
		
		if (!$request->has('receiver_id')) {
		   return response()->json(['success' => false, 'message' => 'No receiver found']);
		}
		$total_weight = 0;
		$items_type = 0;
		if($request->has('total_weight')  && $request->total_weight != '' ){
			$total_weight = $request->total_weight;
		}		
		if($request->has('items_type')  && $request->items_type != '' ){
			$items_type = $request->items_type;
		}
		if( $items_type == 0 ){
			$items = $request->items;
			$stock_arr = [];
	        foreach ($items as $key => $item) {
			    if($item['quantity'] > 0){
	        		$item_stock = Item::find($item['id']);
	        		if($item_stock->total_stock < $item['quantity'] ){
	        			$stock_arr[$item['id']] = [
	        				'id' => $item_stock->id,
	        				'item_name' => ucfirst($item_stock->item_name),
	        				'total_stock' => $item_stock->total_stock
	        			];
	        		}	        		
	        	}
			}
			if(!empty($stock_arr)){
				return response()->json(['success' => false, 'items' => $stock_arr ]);
			}
		}
		$user = Auth::user();
       	$receiver = Receiver::find($request->receiver_id);
       	$referrer = $receiver->referrers->toArray();
       	$receiver_referrer_id = $referrer_id = 0;
       	if($referrer){
       		$referrer_id = $referrer[0]['id'];
			$receiver_referrer_id = $referrer[0]['pivot']['id'];
       	}
		if($request->has('schedule_id') && $request->schedule_id != ''){
			$schedule = Schedule::where(['id'=> $request->schedule_id, 'status' => 0])->first();
			if($schedule){
				$schedule->status = 1;
				//$schedule->save();
			}
			else{
				return response()->json(['success' => false, 'message' => 'Schedule not found']);
			}
		}
		else{
			$record_status = false;
			$current_date = date("Y-m-d");
			if($receiver_referrer_id  != 0 ){
				$schedule = Schedule::where(['receiver_referrer_id' => $receiver_referrer_id, 'schedule_date' => $current_date, 'status' => 0])->first();
				if($schedule) $record_status = true;
			}
			if(!$record_status){
				$schedule = new Schedule;
			}
			
			$schedule->receiver_referrer_id = $receiver_referrer_id;
			$schedule->status = 1;
			$schedule->schedule_date = $current_date;
			$schedule->save();
		}
		//end schedule
		
        if($receiver){
        	$parcel = new Parcel;
        	$parcel->user_id = $user->id;
        	$parcel->title = 'Custom Parcel';
        	$parcel->type = 'custom';
        	$parcel->total_parcels = 1;
			$parcel->parcel_name = json_encode($request->parcel_name);
        	$parcel->save();

        	if( $items_type == 0 ){
		        foreach ($items as $key => $item) {
				    $item_id_array[$item['id']] = ['quantity' => $item['quantity']];
				    if($item['quantity'] > 0){
		        		$item_stock = Item::find($item['id']);
		        		$item_stock->total_stock -= $item['quantity'];
		        		$item_stock->save();
		        	}
				}
				$parcel->items()->attach($item_id_array);
			}

			$received_by = '';
			$delivered_by = '';
			$delivery_date = NULL;
			if($request->has('status') && $request->status == 1){
				$received_by = $request->received_by;
				$delivered_by = $request->delivered_by;
				if($request->delivery_date == ""){
					$delivery_date =  date('Y-m-d');
				}
				else{
					$delivery_date =  $request->delivery_date;
				}
			}
			
			$individual_receivers = '';
			if($request->has('individual_receivers') && !empty($request->individual_receivers)){
				$individual_receiversArray = $request->individual_receivers;
				foreach($individual_receiversArray as $val){
					$ind_receiver = Receiver::find($val);
					if($ind_receiver){
						$ind_receiver->total_parcels = $ind_receiver->total_parcels + 1;
						$ind_receiver->save();
					}
				}
				$individual_receivers = implode(',', $individual_receiversArray);
			}			
			$parcel->receivers()->attach($request->receiver_id, ['receipt_no' => time(),'parcel_qty' => 1, 'bag_qty' => $request->bag_qty,'type' => $request->type, 'status' => $request->status,
				'received_by' => $received_by, 'delivered_by' => $delivered_by, 'delivery_date' => $delivery_date, 'referrer_id' => $referrer_id, 'schedule_id' => $schedule->id, 'comments' => $request->comments, 'total_weight' => $total_weight, 'items_type' =>  $items_type, 'individual_receivers' => $individual_receivers, 'created_by' => $request->created_by ]);

			$parcelreceiver = ParcelReceiver::where('parcel_id', $parcel->id)->where('receiver_id', $receiver->id)->first();
			$schedule->parcel_receiver_id = $parcelreceiver->id;
			$schedule->save();

			// $check_in = CheckIn::find($request->checkin_id);
			// $check_in->status = 1;
			// $check_in->save();

			// $parcelreceiver = ParcelReceiver::where('parcel_id', $parcel->id)->where('receiver_id', $receiver->id)->first();
			// $parcelreceiver->check_in_id = $check_in->id;
			// $parcelreceiver->plan_id = $check_in->plan_id;
			// $parcelreceiver->transaction = $check_in->price;
			// $parcelreceiver->save();

	        return response()->json(['success' => true, 'parcel_receiver_id' => $parcelreceiver->id,  'message' => 'Parcel has been added successfully']);
        }
        else{
        	return response()->json(['success' => false, 'message' => 'No receiver found']);
        }

	} catch (\Throwable $th) {
		$response = [
			'success' => false,
			'message' => $th->getMessage(),
		];
		return response()->json($response, 500);
	}
	}
	
	public function update(Request $request, $id){

		// return $request->parcel_name;
		// die;
		try{
			$items_id_arr = [];
			$db_items_id_arr = [];
			$db_items_id_stock_arr = [];
			$total_weight = 0;
			$items_type = 0;
			if($request->has('total_weight')  && $request->total_weight != '' ){
				$total_weight = $request->total_weight;
			}
			if($request->has('items_type')  && $request->items_type != '' ){
				$items_type = $request->items_type;
			}
			$parcelreceiver = ParcelReceiver::find($id);
			$receiver = Receiver::find($parcelreceiver->receiver_id);
			$referrer = $receiver->referrers->toArray();
	       	$referrer_id = 0;
	       	if(!empty($referrer)){
	       		$referrer_id = $referrer[0]['id'];
	       	}
	        	$parcel = Parcel::find($parcelreceiver->parcel_id);
			if(isset($request->parcel_name[0])){

				if($parcel->parcel_name != null && $parcel->parcel_name != ''){

					 $parcelName = json_decode($parcel->parcel_name);
					 $newParcelName = array_merge($parcelName,$request->parcel_name);

					 $parcel->parcel_name =  json_encode($newParcelName);

				}else{
					$parcel->parcel_name =  json_encode($request->parcel_name);
				}


			}
			// die;
			if( $items_type == 1 ){
				$all_items = $parcel->items()->get();
				if($all_items){
					foreach ($all_items as $key => $item) {
						$item_stock = Item::find($item->id);
						$item_stock->total_stock += $item->pivot->quantity;
						$item_stock->save();
					}
					$parcel->items()->detach();
				}
			}		
	       	if( $items_type == 0 ){
	        	$parcel_items = $parcel->items()->get();
		        foreach ($parcel_items as $key => $value) {
	    			$db_items_id_arr[] = $value->pivot->item_id;
	    			$db_items_id_stock_arr[$value->pivot->item_id] = $value->pivot->quantity;
		        }
				$items = $request->items;
				$stock_arr = [];
		        foreach ($items as $key => $item) {
		        	$items_id_arr[] = $item['id'];
		        	$parcel_item = $parcel->items()->where('item_id', $item['id'])->first();
	        		if($parcel_item){
	        			if($item['pivot']['quantity'] != $parcel_item->pivot->quantity){
	        				$item_stock = Item::find($item['id']);
			        		$item_stock->total_stock += $parcel_item->pivot->quantity;
			        		if($item_stock->total_stock < $item['pivot']['quantity']){
			        			$stock_arr[$item['id']] = [
			        				'id' => $item_stock->id,
			        				'item_name' => $item_stock->item_name,
			        				'total_stock' => $item_stock->total_stock
			        			];
			        		}			        		
	        			}
	        		}
		        	else{
		        		$item_stock = Item::find($item['id']);
		        		if($item_stock->total_stock < $item['pivot']['quantity']){
		        			$stock_arr[$item['id']] = [
		        				'id' => $item_stock->id,
		        				'item_name' => $item_stock->item_name,
		        				'total_stock' => $item_stock->total_stock
		        			];
		        		}
		        	}  
				}
				$array_diff = array_diff($db_items_id_arr, $items_id_arr);
			    if(!empty($array_diff)){
			    	foreach ($array_diff as $key => $item_id ) {
			    		$item = Item::find($item_id);
		        		$item->total_stock += $db_items_id_stock_arr[$item_id];
		        		$item->save();
			    	}
			    }			    
				if(!empty($stock_arr)){
					return response()->json(['success' => false, 'items' => $stock_arr ]);
				}
				$user = Auth::user();
	        	$parcel->user_id = $user->id;
	        	$parcel->title = 'Custom Parcel';
	        	$parcel->type = 'custom';
	        	$parcel->total_parcels = 1;
	        	$parcel->save();
		        foreach ($items as $key => $item) {
		        	$parcel_item = $parcel->items()->where('item_id', $item['id'])->first();
	        		if($parcel_item/*$item['id'] == $row->pivot->item_id*/){
	        			if($item['pivot']['quantity'] != $parcel_item->pivot->quantity){
	        				$item_stock = Item::find($item['id']);
			        		$item_stock->total_stock += $parcel_item->pivot->quantity;
			        		$item_stock->total_stock -= $item['pivot']['quantity'];
			        		$item_stock->save();
	        			}
	        		}
	        		else{
	        			$item_stock = Item::find($item['id']);
		        		$item_stock->total_stock -= $item['pivot']['quantity'];
		        		$item_stock->save();
	        		}
				    $item_id_array[$item['id']] = ['quantity' => $item['pivot']['quantity']];
				}
				$parcel->items()->sync($item_id_array);
			}
			$received_by = '';
			$delivered_by = '';
			$delivery_date = NULL;
			if($request->has('status') && $request->status == 1){
				$received_by = $request->received_by;
				$delivered_by = $request->delivered_by;
				if($request->delivery_date == ""){
					$delivery_date =  NULL;
				}
				else{
					$delivery_date =  $request->delivery_date;
				}
			}
			$individual_receivers = '';
			if($request->has('individual_receivers')){
				$existing_individual_receivers = explode(',', $parcelreceiver->individual_receivers);
				$individual_receiversArray = $request->individual_receivers;
				$new_individual_receivers = array();
				if(!empty($individual_receiversArray)){
					foreach($individual_receiversArray as $val){
						if(!in_array($val, $existing_individual_receivers)){
							$new_individual_receivers[] = $val;
							$ind_receiver = Receiver::find($val);
							if($ind_receiver){
								$ind_receiver->total_parcels = $ind_receiver->total_parcels + 1;
								$ind_receiver->save();
							}
						}
					}
					$individual_receivers = implode(',', $individual_receiversArray);
				}
				if(!empty($existing_individual_receivers)){
					foreach($existing_individual_receivers as $val){
						if(!in_array($val, $individual_receiversArray)){		
							$new_individual_receivers[] = $val;
							$ind_receiver = Receiver::find($val);
							if($ind_receiver){
								$ind_receiver->total_parcels = $ind_receiver->total_parcels - 1;
								$ind_receiver->save();
							}
						}
					}
				}
			}	
			$parcel->receivers()->sync( [$parcelreceiver->receiver_id => ['parcel_qty' => 1, 'bag_qty' => $request->bag_qty, 'individual_receivers' => $individual_receivers, 'type' => $request->type, 'status' => $request->status, 'received_by' => $received_by, 'delivered_by' => $delivered_by, 'delivery_date' => $delivery_date, 'referrer_id' => $referrer_id, 'comments' => $request->comments, 'total_weight' => $total_weight, 'items_type' =>  $items_type, 'created_by' => $request->created_by ] ]);
	        return response()->json(['success' => true, 'message' => 'Parcel has been updated successfully']);

		} catch (\Throwable $th) {
			$response = [
				'success' => false,
				'message' => $th->getMessage(),
			];
			return response()->json($response, 500);
		}
	}
	
	public function delete(Request $request, $id, $restore_stock){
		$parcelreceiver = ParcelReceiver::find($id);
		if($parcelreceiver){
			$parcel = Parcel::find($parcelreceiver->parcel_id);
			if($parcelreceiver->schedule_id != NULL && $parcelreceiver->schedule_id != 0 ){
				$schedule = Schedule::find($parcelreceiver->schedule_id);
				$schedule->status = 0;
				$schedule->save();
			}
			if( $restore_stock == 1 ){
				$parcel_item = $parcel->items()->get();
				foreach ($parcel_item as $key => $item) {
					$item_stock = Item::find($item->id);
					$item_stock->total_stock += $item->pivot->quantity;
					$item_stock->save();
				}
			}
			$parcel->items()->detach();
			$parcel->receivers()->detach();
			$parcel->forceDelete();
			return response()->json(['success' => true, 'message' => 'Parcel has been deleted successfully']);			
		}else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function print_invoice($id, Request $request){
		$user = Auth::user();
		$company = Company::find($user->person->company_id)->toArray();
		$parcelreceiver = ParcelReceiver::with(['parcel.items.unit', 'receiver.person','parcel.user.person'])->find($id)->toArray();
		
		if($request->has('bags') && $request->bags > 0 ){
			$parcelreceiver['bag_qty'] = $request->bags;
		}
		if($parcelreceiver['type'] == 'delivery'){
			$type = 'delivery';
			$type_val = $parcelreceiver['receiver']['person']['line1'].' '.$parcelreceiver['receiver']['person']['line2'];
		}
		else{
			$type = 'collection';
			$type_val = $type;
		}
		return response()->json([
	        'invoice' => view('donation-parcel-invoice', ['data'=>$parcelreceiver, 'company' => $company, 'type' => $type, 'type_val' => $type_val ])->render()
	    ]);	
	}

	public function export( $data ){
		// return $data;

		try{
		$user = Auth::user();
		$company = Company::find($user->person->company_id);
		$table_heading = 'Total Donated Item';
		if($company && $company->package == 'Schedule'){
			$table_heading = 'Total Weight';
		}
		$columns = array('Receiver First Name','Receiver Last Name', /*'Full Name'*/'Email', 'Phone','Number of Adults','Number of Children', 'Line 1', 'Line 2', 'Postcode', 'City', 'Collection Points', 'Delivery Required', $table_heading, 'No of Parcels', 'Dietary Requirments', 'Parcel Details', 'Amount ( £ )', 'Donation Date');
		$result = [];
		foreach ($data as $key => $row) {
			$dietaryRequirment = 'N/A';
			$parcelDetail = 'N/A';

			if( isset($row['parcel']['parcel_name'] ) && $row['parcel']['parcel_name'] != '' && $row['parcel']['parcel_name'] != 'null'){

				$parceljson = json_decode($row['parcel']['parcel_name']);
				
				$parcelDetail = '';

				foreach($parceljson as $parcelRow){

 					$parcelDetail .=  $parcelRow. '| ';

				}

			}elseif($row['parcel']['title'] != null && $row['parcel']['title'] !=''){

				$parcelDetail = $row['parcel']['title'];
			}

			if($row['allreceiver']['diet_items'] != ''){

				$dietaryRequirment = $row['allreceiver']['diet_items'];
			}
		
			$totalNumberOfAdualt = $row['allreceiver']['adult_17_24'] + $row['allreceiver']['adult_25_64']+ $row['allreceiver']['adult_65'];
			$totalNumberOfChild= $row['allreceiver']['child_0_4'] + $row['allreceiver']['child_5_11']+ $row['allreceiver']['child_12_16'];

			$collectionPoints = '';
			// $fullName = ucfirst(@$row['allreceiver']['allperson']['first_name']).' '.ucfirst(@$row['allreceiver']['allperson']['last_name']);
			$newCollectionPonits = 'N/A';
			if(!empty($row['allreceiver']['location']['location_name'])){

				$collectionPoints = $row['allreceiver']['location']['location_name'];

				 $collectionPointsExplod = explode(',',$collectionPoints);
				 $newCollectionPonits = '';

				 foreach($collectionPointsExplod as $collestionRow){
			
					$newCollectionPonits .= $collestionRow. ' | '; 

				 }
			}

			$result[] = [ucfirst($row['allreceiver']['allperson']['first_name']), 
			ucfirst($row['allreceiver']['allperson']['last_name']),//$fullName,
			$row['allreceiver']['allperson']['email'], $row['allreceiver']['allperson']['phone'],$totalNumberOfAdualt,$totalNumberOfChild, 
			$row['allreceiver']['allperson']['line1'], $row['allreceiver']['allperson']['line2'], 
			strtoupper($row['allreceiver']['allperson']['postcode']), 
			$row['allreceiver']['allperson']['city'],rtrim($newCollectionPonits,' | '), 
			ucfirst($row['type']), 
			($company && $company->package == 'Schedule')?$row['total_weight']:count($row['parcel']['items']),
			 $row['bag_qty'],$dietaryRequirment,rtrim($parcelDetail,'| '), $row['transaction'],$row['created_at'] 
			];
		}
		return ['columns' => $columns, 'data' => $result];
	} catch (\Throwable $th) {
		$response = [
			'success' => false,
			'message' => $th->getMessage(),
		];
		return response()->json($response, 500);
	}
	}

	public function parcel_status($id, $status, Request $request){
		$parcelreceiver = ParcelReceiver::find($id);
		if( $status == 1){ // 1 means Received
				$parcelreceiver->status = $status;
				if($parcelreceiver->type == 'delivery'){
					if( $request->has('delivered_by') && $request->delivered_by != '' && $request->has('received_by') && $request->received_by != '' && $request->has('delivery_date') && $request->delivery_date != '' ){
					$parcelreceiver->delivered_by = $request->delivered_by;
					$parcelreceiver->received_by = $request->received_by;
					$parcelreceiver->delivery_date = $request->delivery_date;
					$parcelreceiver->comments = $request->comments;

					}else{
						return response()->json(['success' => false, 'message' => 'Delivered by, received by and delivery_date required']);
					}
				}
				else{
					$user = Auth::user();
					$parcelreceiver->delivered_by = $user->id;
					$parcelreceiver->delivery_date = date('Y-m-d');
					$parcelreceiver->location_id = $request->location_id;;
					$parcelreceiver->comments = '';
				}
				// return response()->json('yes');exit;
				$parcelreceiver->save();
				return response()->json(['success' => true, 'message' => 'Parcel status has been updated successfully']);
		}
		
		else if($status == 2){
			
			$parcelreceiver->status = $status;
				if($parcelreceiver->type == 'delivery'){
					if( $request->has('delivered_by') && $request->delivered_by != ''  && $request->has('delivery_date') && $request->delivery_date != '' ){
					$parcelreceiver->delivered_by = $request->delivered_by;
					$parcelreceiver->received_by = '';
					$parcelreceiver->delivery_date = $request->delivery_date;
					$parcelreceiver->comments = $request->comments;

					}else{
						return response()->json(['success' => false, 'message' => 'Delivered by and delivery_date required']);
					}
				}
				else{
					$user = Auth::user();
					$parcelreceiver->delivered_by = $user->id;
					$parcelreceiver->delivery_date = date('Y-m-d');
				}
				
				$parcelreceiver->save();
				return response()->json(['success' => true, 'message' => 'Parcel status has been updated successfully']);
		}
		else if($status == 3 ){ // cancel

			if($parcelreceiver->status == 3 ){
				return response()->json(['success' => false, 'message' => 'Already updated']);
			}

			$parcelreceiver->delivered_by = '';
			$parcelreceiver->received_by = '';
			$parcelreceiver->delivery_date = NULL;
			$parcelreceiver->status = $status;
			$parcelreceiver->comments = '';
			$parcelreceiver->save();

			$parcel = Parcel::find($parcelreceiver->parcel_id);
			$parcel_item = $parcel->items()->get();
			foreach ($parcel_item as $key => $item) {
				$item_stock = Item::find($item->id);
				$item_stock->total_stock += $item->pivot->quantity;
				$item_stock->save();
			}
			return response()->json(['success' => true, 'message' => 'Parcel status has been updated successfully']);
			
		}
		else{
			$parcelreceiver->delivered_by = '';
			$parcelreceiver->received_by = '';
			$parcelreceiver->delivery_date = NULL;
			$parcelreceiver->status = $status;
			$parcelreceiver->comments = '';
			$parcelreceiver->save();
			return response()->json(['success' => true, 'message' => 'Parcel status has been updated successfully']);
		}
		
		
	}




	public function checkItem($id,Request $request){
		
		// return $id;
		// return $request->all();
		try {

			 $item = Item::where('id',$request->id)->first();

			if($item->monthly_restrication == 1){

				
				$startOfMonth = Carbon::now()->startOfMonth();
				$endOfMonth = Carbon::now()->endOfMonth();

				$parcels = ParcelReceiver::whereBetween('created_at', [$startOfMonth, $endOfMonth])->get();

				if(isset($parcels[0])){

					foreach($parcels as $parcel){

						$item_parcel = ItemParcel::where('parcel_id',$parcel->id)->where('item_id',$request->id)->first();

						if(isset($item_parcel->id)){

							$response = [
								'success' => false,
								'message' => 'This item is limited to once per month, and the client has already received it this month.',
							];

							return response()->json($response, 300);

						}
					}


				}

				
			}

			$response = [
					'success' => true,
					'message' => 'save',
				];

				return response()->json($response, 200);
		

	} catch (\Throwable $th) {
		$response = [
			'success' => false,
			'message' => $th->getMessage(),
		];
		return response()->json($response, 500);
	}
	}
}