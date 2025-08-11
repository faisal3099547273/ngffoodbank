<?php
namespace App\Http\Controllers;
use App\Stock;
use App\ItemStock;
use App\Item;
use App\Company;
use App\Donor;
use App\Donation;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Tymon\JWTAuth\JWTAuth;
use Auth;

class StockController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){

		if($request->has('term')  && $request->term != '' ){
			$term = trim($request->term);

			$stock = Stock::withCount('items')->with(['items'])->with('user.person')
			->orderBy('stocks.created_at','DESC')
			->where('purchase_from', 'like', '%'.trim($term).'%')
			->orWhere('receipt_no', 'like', '%'.trim($term).'%')
			->paginate( env('PAGINATE_LENGTH') );
			return response()->json($stock);
		}
		else{
			$query = Stock::withCount('items')->with(['items'])->with('user.person');
		
			if($request->has('from_date') && $request->from_date != '') {
				$query = $query->whereDate('donated_at', '>=', $request->from_date);
			}

			if($request->has('to_date') && $request->to_date != '') {
				$query = $query->whereDate('donated_at', '<=', $request->to_date);
			}
			
			$query = $query->orderBy('stocks.created_at','DESC');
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
	
	public function edit($id){
		$stock = Stock::with('user.person')->with(['items' => function ($query) {
		        return $query->orderBy('pivot_id','DESC');
		    }])->withCount('items')->find($id);
		return response()->json($stock);
	}
	
	public function store(Request $request){
        try{

			DB::beginTransaction();
			$purchase_detail = $request->purchase_detail;
	        $stock = new Stock;
	        $stock->receipt_no = time();
	        $stock->purchase_from = $purchase_detail['purchase_from'];
	        $stock->purchase_date = $purchase_detail['purchase_date'];
	        $stock->purchase_amt = $purchase_detail['purchase_amt'];
	        $stock->user_id = Auth::user()->id;
	        $stock->save();
	        //
	        $items = $request->items;
	        foreach ($items as $key => $item) {
	        	if($item['stock_quantity'] > 0){
	        		$item_stock = Item::find($item['id']);
	        		$item_stock->total_stock += $item['stock_quantity'];
	        		$item_stock->save();
	        	}

	        	$stock->items()->attach($item['id'], ['stock_quantity' => $item['stock_quantity'], 'expiry_date' => date("Y-m-d", strtotime($item['expiry_date'])) ]);
			}
			DB::commit();
	        return response()->json(['success' => true, 'stock_id' => $stock->id,  'message' => 'Stock has been added successfully']);
	    }
	    catch(\Exception $e){
			DB::rollback();
			return response()->json(['success' => false, 'message' => $e->getMessage() ]);
		}
	}

	public function update(Request $request, $id){
		$items_id_arr = [];
		$db_items_id_arr = [];
		$db_items_id_stock_arr = [];

		$stock = Stock::find($id);
		$purchase_detail = $request->purchase_detail;
		$stock->purchase_from = $purchase_detail['purchase_from'];
	    $stock->purchase_date = $purchase_detail['purchase_date'];
	    $stock->purchase_amt = $purchase_detail['purchase_amt'];
	    $stock->save();
        $items = $request->items;
        $stock_item = $stock->items()->get();

        foreach ($stock_item as $key => $value) {
        	$db_items_id_arr[] = $value->pivot->item_id;
        	$db_items_id_stock_arr[$value->pivot->item_id] = $value->pivot->stock_quantity;
        }

       	foreach ($items as $key => $item) {
       		$items_id_arr[] = $item['id'];
	       	$entry =  $stock->items()->where('expiry_date', $item['pivot']['expiry_date'])->where('item_id', $item['id'])->first();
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

	      	$item_id_array[$item['id']] = ['stock_quantity' => $item['pivot']['stock_quantity'], 'expiry_date' => date("Y-m-d", strtotime($item['pivot']['expiry_date'])) ];
	      		
	    }
	    $array_diff = array_diff($db_items_id_arr, $items_id_arr);
	    if(!empty($array_diff)){
	    	foreach ($array_diff as $key => $item_id ) {
	    		$item = Item::find($item_id);
        		$item->total_stock -= $db_items_id_stock_arr[$item_id];
        		$item->save();
	    	}

	    }

	   	$stock->items()->sync($item_id_array);
       	return response()->json(['success' => true, 'donation_id' => $stock->id,  'message' => 'Stock has been updated successfully']);
	}
public function delete(Request $request, $id, $delete_stock) {
    $stock = Stock::find($id);

    if (!$stock) {
        return response()->json(['success' => false, 'message' => 'Stock not found']);
    }

    try {
        DB::beginTransaction();

        if ($delete_stock == 1) {
            $stockItems = $stock->items()->get();

            foreach ($stockItems as $item) {
                $entry = $stock->items()->where('item_id', $item->id)->first();
                $itemToUpdate = Item::find($item->id);

                if ($entry) {
                    if ($itemToUpdate) {
                        $itemToUpdate->total_stock -= $entry->pivot->stock_quantity;
                        $itemToUpdate->save();
                    } else {
                        // Log the issue but continue with the loop
                        \Log::warning("Item not found for ID: {$item->id}");
                    }
                } else {
                    // Log the issue but continue with the loop
                    \Log::warning("Entry not found for Item ID: {$item->id}");
                }
            }
        }

        // Detach items (if needed)
        // $stock->items()->detach();

        $stock->deleted_by = Auth::user()->id;
        $stock->save();
        $stock->delete();
        DB::commit();

        return response()->json(['success' => true, 'message' => 'Stock has been deleted successfully']);
    } catch (\Exception $e) {
        DB::rollback();
        return response()->json(['success' => false, 'message' => $e->getMessage()]);
    }
}


// 	public function delete(Request $request, $id, $delete_stock){
// 		$stock = Stock::find($id);
// 		if($stock){
// 			try{
// 				DB::beginTransaction();
				
// 				if($delete_stock == 1){
// 					$stock_item = $stock->items()->get();
// 					foreach ($stock_item as $key => $item) {
// 						$entry =  $stock->items()->where('item_id', $item['id'])->first();
// 						$item = Item::find($item['id']);
// 		        		$item->total_stock -= $entry->pivot->stock_quantity;
// 		        		$item->save();
		        		
// 					}
// 				}
// 				//$stock->items()->detach();
// 				$stock->deleted_by = Auth::user()->id;
// 				$stock->save();
// 				$stock->delete();
// 				DB::commit();
// 				return response()->json(['success' => true, 'message' => 'Stock has been deleted successfully']);
// 			}
// 			catch(\Exception $e){
// 				DB::rollback();
// 				return response()->json(['success' => false, 'message' => $e->getMessage() ]);
// 			}	
// 		}
// 		else{
// 			return response()->json(['success' => true, 'message' => 'Something wrong with server please try again!']);
// 		}
// 	}
	public function single_item(Request $request){
		try {
			// return $request->all();
			if ($request->stock_quantity > 0) {
				if ($request->stock_type == 0) {
					DB::beginTransaction();
					$stock = new Stock;
					$stock->receipt_no = time();
					$stock->purchase_from = $request->purchase_from;
					$stock->purchase_date = date('Y-m-d');
					$stock->purchase_amt = $request->purchase_amt;
					$stock->user_id = Auth::user()->id;
					$stock->save();
				
					// Check if the item was found successfully
					// return $request->all();
					$item_stock = Item::find($request->item_id);
					if ($item_stock) {
						$item_stock->total_stock += $request->stock_quantity;
						$item_stock->save();
						// $item_stock = Item::find($request->item_id);
				
						$stock->items()->attach($request->item_id, ['stock_quantity' => $request->stock_quantity]);
						DB::commit();
						return response()->json(['success' => true, 'stock_id' => $stock->id,  'message' => 'Stock has been added successfully']);
					} else {
						DB::rollback();
						return response()->json(['success' => false, 'message' => 'Item not found']);
					}
				}else {
					DB::beginTransaction();
					$donor = Donor::find($request->donor_id);
					$donation = new Donation;
					$donation->donor_id = $request->donor_id;
					$donation->receipt_no = time();
					$donation->save();
					// Use a different variable to find the donation
					$foundDonation = Donation::find($donation->id);
					if ($request->stock_quantity > 0) {
						$item_stock = Item::find($request->item_id);
						$item_stock->total_stock += $request->stock_quantity;
						$item_stock->save();
					}
					$foundDonation->items()->attach($request->item_id, ['stock_quantity' => $request->stock_quantity, 'expiry_date' => date("Y-m-d", strtotime($request->expiry_date))]);
					DB::commit();
					return response()->json(['success' => true, 'donation_id' => $foundDonation->id,  'message' => 'Donation has been added successfully']);
				}
			} else {
				return response()->json(['success' => false, 'message' => 'Stock quantity must be greater than zero']);
			}
	
		} catch (\Exception $e) {
			DB::rollback();
			return response()->json(['success' => false, 'message' => $e->getMessage()]);
		}
	}
	
	// public function single_item(Request $request){
    //     try{
	//         if($request->stock_quantity > 0){
    //     		if($request->stock_type == 0 ){
	// 				DB::beginTransaction();	
	// 		        $stock = new Stock;
	// 		        $stock->receipt_no = time();
	// 		        $stock->purchase_from = $request->purchase_from;
	// 		        $stock->purchase_date = date('Y-m-d');
	// 		        $stock->purchase_amt = $request->purchase_amt;
	// 		        $stock->user_id = Auth::user()->id;
	// 		        $stock->save();
	// 	    		$item_stock = Item::find($request->item_id);
	// 	    		$item_stock->total_stock += $request->stock_quantity;
	// 	    		$item_stock->save();
		        	

	// 	        	$stock->items()->attach($request->item_id, ['stock_quantity' => $request->stock_quantity ]);
					
	// 				DB::commit();
	// 					 return response()->json(['success' => true, 'stock_id' => $stock->id,  'message' => 'Stock has been added successfully']);
	// 			}
	// 			else{

	// 				DB::beginTransaction();
	// 				$donor = Donor::find($request->donor_id);
	// 		        $donation = new Donation;
	// 		        $donation->donor_id = $request->donor_id;
	// 		        $donation->receipt_no = time();
	// 		        $donation->save();
	// 		        // 
	// 	        	$donation = Donation::find($donation->id);
	// 	        	if($request->stock_quantity > 0){
	// 	        		$item_stock = Item::find($request->item_id);
	// 	        		$item_stock->total_stock += $request->stock_quantity;
	// 	        		$item_stock->save();
	// 	        	}
	// 	        	$donation->items()->attach($request->item_id, ['stock_quantity' => $request->stock_quantity, 'expiry_date' => date("Y-m-d", strtotime($request->expiry_date)) ]);
	// 	        	DB::commit();
	// 	        	return response()->json(['success' => true, 'donation_id' => $donation->id,  'message' => 'Donation has been added successfully']);
	// 			}
		        
	// 	    }
	//         else{
	//         	 return response()->json(['success' => false, 'message' => 'Stock quantity must be greater than zero']);
	//         }
		    
	//     }
	//     catch(\Exception $e){
	// 		DB::rollback();
	// 		return response()->json(['success' => false, 'message' => $e->getMessage() ]);
	// 	}
	// }


	public function print_invoice($id){
		$company = Company::first();
		$stock = Stock::with(['items' => function ($query) {
		        return $query->orderBy('pivot_id','DESC');
		    }])->find($id)->toArray();
		return response()->json([
	        'invoice' => view('stock-invoice', ['stock'=>$stock, 'company' => $company ])->render()
	    ]);	
	}

	public function sources(){
		$stock = Stock::distinct()->get('purchase_from as name');
		return response()->json($stock);
	}
	
	public function export( $data ){
		//echo "<pre>";print_r($data);exit;
		
		$columns = array('Donor First Name', 'Donor Last Name', 'Email', 'Phone', 'Line 1', 'Line 2', 'Postcode', 'City', 'Entity Type', 'Organization Name', 'Total Donated Items', 'Donation Date');
		$result = [];
		foreach ($data as $key => $row) {
			$result[] = [ $row['donor']['person']['first_name'], $row['donor']['person']['last_name'], $row['donor']['person']['email'], $row['donor']['person']['phone'], $row['donor']['person']['line1'], $row['donor']['person']['line2'], $row['donor']['person']['postcode'], $row['donor']['person']['city'], ucfirst($row['donor']['entity_type']), $row['donor']['organization'], $row['items_count'], $row['donated_at'] ];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}
}
