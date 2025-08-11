<?php

namespace App\Http\Controllers;

use Validator;
use App\Location;
use App\Barcodelog;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Auth;

class LocationController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){
		if($request->has('term')  && $request->term != '' ){
			$term = trim($request->term);
			$hypothesis = false;
			if( is_numeric($term) && strlen($term) >= 8 ){
				// Suppose term is barcode
				$query = Location::all();
				$query = $query->where('barcode', $term);
				//->orderBy('items.created_at','DESC')
				$query = $query->paginate( env('PAGINATE_LENGTH'), ['id', 'category_id', 'item_name', 'slug', 'total_stock', 'barcode', 'measuring_value'] );
				if( !$query->isEmpty() ){
					$hypothesis = true;
				}
			}
			
			return response()->json($query);
		}
		else{
			$query = Location::all();

	        if($request->has('location_name') && $request->location_name != '') {
				$query = $query->where('location_name', 'LIKE', '%' . trim($request->location_name) . '%');
			}


			// $query = $query->orderBy('items.item_name','ASC');
			// if( !$request->has('export') ){
			// 	$query = $query->paginate( env('PAGINATE_LENGTH'), ['id', 'category_id', 'item_name', 'slug', 'total_stock', 'barcode', 'measuring_value'] );
			// }else{
			// 	$result = $query->get()->toArray();
			// 	$response = $this->export( $result );
			// 	return response()->json($response);exit;
			// }
			return response()->json($query);
		}

	}
	
	public function store(Request $request){

		$this->validate($request, [
            'name' => 'required',
            'place' => 'required',
        ]);
       
		
		//
		/*$items_slug_check_master = Item::on('mysql2')->where('slug', str_slug($request->item_name, '-'))->where('category_id', $request->category_id)->where('deleted_at', '=', NULL)->first();
		if($items_slug_check_master){
    		return response()->json(['success' => false, 'message' => 'Item already exists']);	
		}*/

    	$location = new Location;
		$location->location_name = $request->name;
		$location->place = $request->place;
		$location->save();

		
		
		return response()->json(['success' => true, 'id' => $location->id, 'data'  => $location, 'message' => 'Location has been added successfully']);	
	}
	
	public function update(Request $request, $id){
		str_slug($request->item_name, '-');
		$this->validate($request, [
            'item_name' => 'required',
            'barcode' => 'unique:items,barcode,'.$id.',id,deleted_at,NULL',
        ]);
        if ($request->file('image')) {
			$this->validate($request, [
	            'image' => 'image|mimes:jpeg,png,jpg,gif,svg|max:2048'
	        ]);
		}

		//
		$items_slug_check = Item::where('slug', str_slug($request->item_name, '-'))->where('category_id', $request->category_id)->where('id', '!=', $id)->where('deleted_at', '=', NULL)->first();
		if($items_slug_check){
    		return response()->json(['success' => false, 'message' => 'Item already exists']);	
		}

    	$item = Item::find($id);
		$item->category_id = $request->category_id;
		$item->item_name = $request->item_name;
		$item->slug = str_slug($request->item_name, '-');
		$item->description = $request->description;
		$item->barcode = trim($request->barcode);
		
		if ($files = $request->file('image')) {
           $destinationPath = 'images/items';
           $itemimage = date('YmdHis') . "." . $files->getClientOriginalExtension();
           $files->move($destinationPath, $itemimage);
           $item->image = $destinationPath.'/'. $itemimage;
        }
        $item->measuring_value = $request->measuring_value;
		$item->unit_id = $request->unit_id;
		if( $request->has('total_stock') ) $item->total_stock = $request->total_stock;
		$item->save();
		return response()->json(['success' => true, 'id' => $id, 'message' => 'Item has been updated successfully']);
		
	}
	public function edit($id)  {
		$location = Location::find($id);
		return response()->json($location);
	}
	
	public function delete($id){
		$location = Location::find($id);
		if($location){
			$location->deleted_by = Auth::user()->id;
			$location->save();
			$location->delete();
			return response()->json(['success' => true, 'message' => 'Location has been deleted successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function items(){
		//$query = Item::orderBy('items.item_name', 'ASC')->get(['id', 'name as text']);
		//return response()->json($query);
		$query = Item::orderBy('items.item_name', 'ASC')->get(['id', 'item_name as text'])->toArray();
		array_unshift($query, ['id' => '', 'text' => "--- Please Select ---"]);
		/*echo "<pre>";
		print_r($query); exit;*/
		return response()->json($query);
	}
	
	public function items_by_id($id){
		$item = Item::where('id', $id)->first();
		$master = false;
		if($item){
			$item['master'] = $master;
			return response()->json($item);	
		}
		else{
			$item = Item::on('mysql2')->with(['category', 'unit'])->where('barcode', $barcode)->first();
			if($item){
				$item['master'] = true;
				return response()->json($item);
			}else{
				return response()->json($item);
			}
			
		}
	}

	public function items_by_barcode($barcode){
		//$item = Item::with(['category', 'unit'])->where('barcode', $barcode)->first();
		$item = Item::where('barcode', $barcode)->first();
		$master = false;
		if($item){
			$item['master'] = $master;
			return response()->json($item);	
		}
		else{
			$barcodelog = new Barcodelog;
			$barcodelog->barcode = $barcode;
			$barcodelog->save();
			$item = Item::on('mysql2')->with(['category', 'unit'])->where('barcode', $barcode)->first();
			if($item){
				$item['master'] = true;
				return response()->json($item);
			}else{
				return response()->json($item);
				
			}
			
		}
	}

	public function items_by_slug($slug){
		$item = Item::with(['category', 'unit'])->where('slug', '=', $slug)->first();
		$master = false;
		if($item){
			$item['master'] = true;
			return response()->json($item);	
		}
		else{
			$item = Item::on('mysql2')->with(['category', 'unit'])->where('slug', '=', $slug)->first();
			if($item){
				$item['master'] = true;
				return response()->json($item);
			}else{
				return response()->json($item);
			}
			
		}
	}

	
	public function export( $data ){
		//echo "<pre>";print_r($data);exit;
		
		$columns = array('Item Name', 'Barcode', 'Category', 'Description', 'Total Stock');
		$result = [];
		foreach ($data as $key => $row) {
			$result[] = [ $row['item_name'], $row['barcode'], $row['category']['title'], $row['description'], $row['total_stock'] ];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}
}