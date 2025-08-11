<?php
namespace App\Http\Controllers;
use Validator;
use App\Donation;
use App\Person;
use App\Donor;
use App\Item;
use App\Company;
use App\DonationItem;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Tymon\JWTAuth\JWTAuth;
use Auth;

class DonationController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){
		$query2 = 0;
		if($request->has('term')  && $request->term != '' ){
			$term = trim($request->term);	
			$query =  Donation::with(['donor.person:id,first_name,last_name,phone,email,city,postcode,line1,line2'])->withCount('items')->with(['items'])->whereHas('donor.person',function($q) use ($term){
				$q->where('first_name', 'LIKE', '%' . $term . '%')
				->orWhere('last_name', 'like', '%'.$term.'%');
			})->orWhereHas('donor',function($q) use ($term){
				$q->where('organization', 'LIKE', '%' . $term . '%');
			})
			->orWhere('receipt_no', 'like', '%'.trim($term).'%')
			->orderBy('donations.created_at','DESC')
			->paginate( env('PAGINATE_LENGTH') );

			return response()->json($query);
		}
		else{
			$query = Donation::with(['donor.person:id,first_name,last_name,phone,email,city,postcode,line1,line2'])->withCount('items')->with(['items']);
			if($request->has('donor_id') && $request->donor_id != '') {
				$query = $query->where('donor_id', 'LIKE', '%' . trim($request->donor_id) . '%');
			}

			if($request->has('from_date') && $request->from_date != '') {
				$query = $query->whereDate('donated_at', '>=', $request->from_date);
			}

			if($request->has('to_date') && $request->to_date != '') {
				$query = $query->whereDate('donated_at', '<=', $request->to_date);
			}

			if($request->has('donation_type') && $request->donation_type != '') {
				$query = $query->where('type', $request->donation_type );
				if($request->donation_type == 2){
					$query2 = $query->sum('amount');
				}

			}
			
			$query = $query->orderBy('donations.created_at','DESC');
			if( !$request->has('export') ){

				$query = $query->paginate( env('PAGINATE_LENGTH') );
			}else{
				$result = $query->get()->toArray();
				$response = $this->export( $result );
				return response()->json($response);exit;
			}

			if($request->has('report')){
				return response()->json(['query1' => $query, 'query2' => $query2]);
			}
			return response()->json($query);
		}
	}

	public function edit($id){
		$donations = Donation::with(['donor.person','items'])->withCount('items')->find($id);
		return response()->json($donations);
	}
	
	public function store(Request $request){
		$this->validate($request, [
			'donor_id' => 'required|exists:donors,id'
        ]);

        try{

			DB::beginTransaction();

	        $donor = Donor::find($request->donor_id);
	        $donation = new Donation;
	        $donation->donor_id = $request->donor_id;
	        $donation->receipt_no = time();
	        if( $request->has('type') && $request->type == 2 ){
				 $donation->type = $request->type;
				 $donation->amount = $request->amount;

			}
	        $donation->save();
	        //
	        if( $request->has('type') &&  $request->type == 1){
	        	$donation = Donation::find($donation->id);
		        $items = $request->items;
		        if(!empty($items)){
			        foreach ($items as $key => $item) {
			        	if($item['stock_quantity'] > 0){
			        		$item_stock = Item::find($item['id']);
			        		$item_stock->total_stock += $item['stock_quantity'];
			        		$item_stock->save();
			        	}
			        	$donation->items()->attach($item['id'], ['stock_quantity' => $item['stock_quantity'], 'expiry_date' => date("Y-m-d", strtotime($item['expiry_date'])) ]);

					    /*$item_id_array[$item['id']] = ['stock_quantity' => $item['stock_quantity'], 'expiry_date' => $item['expiry_date']];*/
					}
				}
			}

			DB::commit();
			// this was removed due to different values for expiry date.
			//$donation->items()->attach($item_id_array);
	        return response()->json(['success' => true, 'donation_id' => $donation->id,  'message' => 'Donation has been added successfully']);
	    }
	    catch(\Exception $e){
			DB::rollback();
			return response()->json(['success' => false, 'message' => $e->getMessage() ]);
		}
	}
	
	public function create_or_update(Request $request){
		$this->validate($request, [
            'item_name' => 'required'   
        ]);

        $item = Item::updateOrCreate(
		    ['barcode' => $request->barcode ],
		    ['category_id' => $request->category_id, 'unit_id' => $request->unit_id, 'item_name' => ucfirst($request->item_name), 'slug' => 'items-slug', 'description' => $request->description, 'measuring_value' => $request->measuring_value ]
		);
		return response()->json(['success' => true, 'id' => $item->id, 'message' => 'Item has been added successfully']);
	}

	public function update(Request $request, $id){
		$donation = Donation::find($id);
		if( $request->has('type') && $request->type == 2 ){
			 $donation->type = $request->type;
			 $donation->amount = $request->amount;
			 $donation->save();
			 $donation_item = $donation->items()->get();
			 if($donation_item){
			 	foreach ($donation_item as $key => $value) {
		        	$donoritem = DonationItem::find($value->pivot->id);
		        	if($donoritem){
		        		$donoritem->forceDelete();
		        	}	
		        }
			 }
		}
		else{
			$items_id_arr = [];
			$db_items_id_arr = [];
			$db_items_id_stock_arr = [];
			$donation->type = 1;
			$donation->amount = 0;
			$donation->save();

			$items = $request->items;
	        $donation_item = $donation->items()->get();
	        foreach ($donation_item as $key => $value) {
	        	$db_items_id_arr[] = $value->pivot->item_id;
	        	$db_items_id_stock_arr[$value->pivot->item_id] = $value->pivot->stock_quantity;
	        }

	       	foreach ($items as $key => $item) {
	       		$items_id_arr[] = $item['id'];
		       	$entry =  $donation->items()->where('expiry_date', $item['pivot']['expiry_date'])->where('item_id', $item['id'])->first();
		      	if($entry){
		      		if($item['pivot']['stock_quantity'] != $entry->pivot->stock_quantity){
		      			$item_stock = Item::find($item['id']);
		        		$item_stock->total_stock -= $entry->pivot->stock_quantity;
		        		$item_stock->total_stock += $item['pivot']['stock_quantity'];
		        		$item_stock->save();
		      		}
		      	}
		      	else{
		      		$item_stock = Item::find($item['id']);
	        		$item_stock->total_stock += $item['pivot']['stock_quantity'];
	        		$item_stock->save();
		      	}
		      	$entry = $donation->items()->attach($item['id'], ['stock_quantity' => $item['pivot']['stock_quantity'], 'expiry_date' => date("Y-m-d", strtotime($item['pivot']['expiry_date'])) ]);
		      		$entry =  $donation->items()->where('expiry_date', $item['pivot']['expiry_date'])->where('item_id', $item['id'])->first();
		      		
		    }

		    $array_diff = array_diff($db_items_id_arr, $items_id_arr);
		    if(!empty($array_diff)){
		    	foreach ($array_diff as $key => $item_id ) {
		    		$item = Item::find($item_id);
	        		$item->total_stock -= $db_items_id_stock_arr[$item_id];
	        		$item->save();
		    	}

		    }
		   
		    foreach ($donation_item as $key => $value) {
	        	$donoritem = DonationItem::find($value->pivot->id);
	        	if($donoritem){
	        		$donoritem->forceDelete();
	        	}	
	        }
		}
        
       	return response()->json(['success' => true, 'donation_id' => $donation->id,  'message' => 'Donation has been updated successfully']);
	}

	public function delete(Request $request, $id){
		$donation = Donation::find($id);
		if($donation){
			try{
				DB::beginTransaction();
				$donation->items()->detach();
				$donation->deleted_by = Auth::user()->id;
				$donation->save();
				$donation->delete();
				DB::commit();
				return response()->json(['success' => true, 'message' => 'Donation has been deleted successfully']);
			}
			catch(\Exception $e){
				DB::rollback();
				return response()->json(['success' => false, 'message' => $e->getMessage() ]);
			}	
		}
		else{
			return response()->json(['success' => true, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function print_invoice($id){

		$user = Auth::user();
		$company = Company::find($user->person->company_id)->toArray();
		$donations = Donation::with(['donor.person','items.unit'])->find($id)->toArray();
		return response()->json([
	        'invoice' => view('donation-invoice', ['donations'=>$donations, 'company' => $company])->render()
	    ]);	
	}
	
	public function export( $data ){
		//echo "<pre>";print_r($data);exit;
		
		$columns = array('Donor First Name', 'Donor Last Name', 'Email', 'Phone', 'Line 1', 'Line 2', 'Postcode', 'City', 'Entity Type', 'Organization Name', 'Total Donated Items', 'Donation Date');
		$result = [];
		foreach ($data as $key => $row) {
			$total_collected_item = ($row['type'] == 2)?'GBP'.$row['amount']:$row['items_count'];
			$result[] = [ucfirst($row['donor']['person']['first_name']), ucfirst($row['donor']['person']['last_name']), $row['donor']['person']['email'], $row['donor']['person']['phone'], $row['donor']['person']['line1'], $row['donor']['person']['line2'], strtoupper($row['donor']['person']['postcode']), $row['donor']['person']['city'], ucfirst($row['donor']['entity_type']), $row['donor']['organization'], $total_collected_item, $row['donated_at'] ];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}
}
