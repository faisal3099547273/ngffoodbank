<?php

namespace App\Http\Controllers;

use Validator;
use App\Item;
use App\Barcodelog;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Auth;

class ItemController extends Controller
{
	public function __construct() {}

	public function index(Request $request)
	{

		if ($request->has('term')  && $request->term != '') {

			$term = trim($request->term);
			$hypothesis = false;
			if (is_numeric($term) && strlen($term) >= 8) {
				// Suppose term is barcode`
				$query = Item::with('category', 'parent');

				$query = $query->where('barcode', $term);
				//->orderBy('items.created_at','DESC')
				$query = $query->paginate(env('PAGINATE_LENGTH'), ['id', 'parrent', 'category_id', 'item_name', 'slug', 'total_stock', 'barcode', 'measuring_value']);
				if (!$query->isEmpty()) {
					$hypothesis = true;
				}
			}
			if (!$hypothesis) {

				$query = Item::with('category', 'parent')->whereHas('category', function ($q) use ($term) {
					$q->where('title', 'LIKE', '%' . $term . '%');
				})->orWhere('item_name', 'like', '%' . $term . '%')
					//->orWhere('barcode', $term)

					->orderBy('items.created_at', 'DESC')
					->paginate(env('PAGINATE_LENGTH'), ['id', 'parrent', 'category_id', 'item_name', 'slug', 'total_stock', 'barcode', 'measuring_value']);
			}
			foreach ($query as $item) {
				$item->total_stock = $this->calculateTotalStock($item->id);
				$childItemCount = Item::where('parrent', $item->id)->count();
				$item->childItem_Count = $childItemCount;
			}

			return response()->json($query);
		} else {

			$query = Item::with('category', 'parent');

			if ($request->has('item_name') && $request->item_name != '') {
				$query = $query->where('item_name', 'LIKE', '%' . trim($request->item_name) . '%');
			}

			if ($request->has('barcode') && $request->barcode != '') {
				$query = $query->where('barcode', trim($request->barcode));
			}

			if ($request->has('category_id') && $request->category_id != '') {
				$query = $query->where('category_id', $request->category_id);
			}

			if (($request->has('stock_operator') && $request->stock_operator != '') && ($request->has('total_stock') && $request->total_stock != '')) {
				if ($request->stock_operator == '>') {
					$query = $query->where('total_stock', '>', $request->total_stock);
				}
				if ($request->stock_operator == '<') {
					$query = $query->where('total_stock', '<', $request->total_stock);
				}
				if ($request->stock_operator == '>=') {
					$query = $query->where('total_stock', '>=', $request->total_stock);
				}
				if ($request->stock_operator == '<=') {
					$query = $query->where('total_stock', '<=', $request->total_stock);
				}
				if ($request->stock_operator == '=') {
					$query = $query->where('total_stock', '=', $request->total_stock);
				}
			}

			$query = $query->orderBy('items.item_name', 'ASC');
			if (!$request->has('export')) {
				$query = $query->paginate(env('PAGINATE_LENGTH'), ['id', 'parrent',  'category_id', 'item_name', 'slug', 'total_stock', 'barcode', 'measuring_value']);
			} else {
				$result = $query->get()->toArray();
				$response = $this->export($result);
				return response()->json($response);
				exit;
			}
			foreach ($query as $item) {
				$item->total_stock = $this->calculateTotalStock($item->id);
				$childItemCount = Item::where('parrent', $item->id)->count();
				$item->childItem_Count = $childItemCount;
			}
			return response()->json($query);
		}
	}
	public function calculateTotalStock($itemId)
	{
		$item = Item::find($itemId);
		if (!$item) {
			return 0;
		}

		$totalStock = $item->total_stock;

		// Calculate total stock for child items of the current parent
		$childItems = Item::where('parrent', $itemId)->get();
		foreach ($childItems as $child) {
			$totalStock += $this->calculateTotalStock($child->id);
		}

		return $totalStock;
	}

	public function edit($id)
	{
		$item = Item::with(['category', 'unit', 'parent'])->find($id);
		$childItems = Item::where('parrent', $item->id)->get();

		$item->child_items = $childItems;
		// return "SS";
		return response()->json($item);
	}

	public function store(Request $request)
	{
		// return $request->all();
		try {
			$this->validate($request, [
				'item_name' => 'required',
				/* 'barcode' => 'unique:items'*/
				'barcode' => 'unique:items,barcode,NULL,id,deleted_at,NULL',
			]);
			if ($request->file('image')) {
				$this->validate($request, [
					'image' => 'image|mimes:jpeg,png,jpg,gif,svg|max:2048'
				]);
			}
			$items_slug_check = Item::where('slug', str_slug($request->item_name, '-'))->where('category_id', $request->category_id)->where('deleted_at', '=', NULL)->first();
			if ($items_slug_check) {
				return response()->json(['success' => false, 'message' => 'Item already exists']);
			}
			//
			/*$items_slug_check_master = Item::on('mysql2')->where('slug', str_slug($request->item_name, '-'))->where('category_id', $request->category_id)->where('deleted_at', '=', NULL)->first();
			if($items_slug_check_master){
				return response()->json(['success' => false, 'message' => 'Item already exists']);	
			}*/

			$item = new Item;
			if ($request->parent == '') {
				$request->parent = 0;
			}
			$item->monthly_restrication = 0;//$request->monthly_restrication;
			$item->category_id = $request->category_id;
			$item->item_name = ucfirst($request->item_name);
			$item->slug = str_slug($request->item_name, '-');
			$item->description = $request->description;
			$item->parrent = $request->parent ?? 0;
			$item->barcode = trim($request->barcode);
			ini_set('memory_limit', '4096M');
			if ($files = $request->file('image')) {
				$destinationPath = 'images/items';
				$itemimage = date('YmdHis') . "." . $files->getClientOriginalExtension();
				$files->move($destinationPath, $itemimage);
				$item->image = $destinationPath . '/' . $itemimage;
			}
			$item->measuring_value = $request->measuring_value;
			$item->unit_id = $request->unit_id;
			$item->total_stock = ($request->has('total_stock') && $request->total_stock > 0) ? $request->total_stock : 0;
			// $item->save();
			if ($item->parrent != 0) {
			// Get the parent item
			$parent_item = Item::find($item->parrent);
			$item->total_stock = $parent_item->total_stock;
		    }
		     $item->save();

			// add item to master db if not exists
			// if($request->has('barcode') && $request->barcode != ''){
			// 	$master_item = Item::on('mysql2')->where('barcode', trim($request->barcode))->first();
			// 	if(!$master_item){
			// 		$master_item = new Item;
			// 		$master_item->setConnection('mysql2');
			// 		$master_item->category_id = $request->category_id;
			// 		$master_item->item_name = $request->item_name;
			// 		$master_item->slug = str_slug($request->item_name, '-');
			// 		$master_item->description = $request->description;
			// 		$master_item->barcode = $request->barcode;
			// 		$master_item->unit_id = $request->unit_id;
			// 		$item->measuring_value = $request->measuring_value;
			// 		$master_item->total_stock = ($request->has('total_stock') && $request->total_stock > 0)?$request->total_stock:0;
			// 		$master_item->save();

			// 	}
			// }
			return response()->json(['success' => true, 'id' => $item->id, 'data'  => $item, 'message' => 'Item has been added successfully']);
		} catch (\Exception $e) {
			return response()->json(['success' => false, 'message' => $e->getMessage()]);
		}
	}

	public function update(Request $request, $id)
	{
		// return response()->json($request);	
		str_slug($request->item_name, '-');
		$this->validate($request, [
			'item_name' => 'required',
			'barcode' => 'unique:items,barcode,' . $id . ',id,deleted_at,NULL',
		]);
		if ($request->file('image')) {
			$this->validate($request, [
				'image' => 'image|mimes:jpeg,png,jpg,gif,svg|max:2048'
			]);
		}

		//
		$items_slug_check = Item::where('slug', str_slug($request->item_name, '-'))->where('category_id', $request->category_id)->where('id', '!=', $id)->where('deleted_at', '=', NULL)->first();
		if ($items_slug_check) {
			return response()->json(['success' => false, 'message' => 'Item already exists']);
		}

		$item = Item::find($id);

		if ($request->parent == "null") {
			$request->parent = 0;
		}
		$item->monthly_restrication = 0;//$request->monthly_restrication;
		$item->category_id = $request->category_id;
		$item->item_name = $request->item_name;
		$item->parrent = $request->parent;
		$item->slug = str_slug($request->item_name, '-');
		$item->description = $request->description;
		$item->barcode = trim($request->barcode);

		if ($files = $request->file('image')) {
			$destinationPath = 'images/items';
			$itemimage = date('YmdHis') . "." . $files->getClientOriginalExtension();
			$files->move($destinationPath, $itemimage);
			$item->image = $destinationPath . '/' . $itemimage;
		}
		$item->measuring_value = $request->measuring_value;
		$item->unit_id = $request->unit_id;
		if ($request->has('total_stock')) $item->total_stock = $request->total_stock;
		// Check if the item is a child item
		if ($item->parrent != 0) {
			// Get the parent item
			$parent_item = Item::find($item->parrent);

			// Update the parent stock
			$parent_item->total_stock +=  $item->total_stock;
			$parent_item->save();
			$item->total_stock = $parent_item->total_stock;
		}
		$item->save();
		return response()->json(['success' => true, 'id' => $id, 'message' => 'Item has been updated successfully']);
	}

	public function delete($id)
	{
		$item = Item::find($id);
		if ($item) {
			$item->deleted_by = Auth::user()->id;
			$item->save();
			$item->delete();
			return response()->json(['success' => true, 'message' => 'Item has been deleted successfully']);
		} else {
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function items()
	{
		//$query = Item::orderBy('items.item_name', 'ASC')->get(['id', 'name as text']);
		//return response()->json($query);
		$query = Item::orderBy('items.item_name', 'ASC')->get(['id', 'item_name as text'])->toArray();
		// $query = Item::where('parrent', 0)->orderBy('items.item_name', 'ASC')->get()->toArray();
		// $query = Item::orderBy('items.item_name', 'ASC')->get()->toArray();
		array_unshift($query, ['id' => '', 'text' => "--- Please Select ---"]);
		/*echo "<pre>";
		print_r($query); exit;*/
		return response()->json($query);
	}

	/**
	 * Get items by category id
	 */
	public function items_by_categoryid($category_id)
	{
		$item = Item::where('category_id', $category_id)->orderByRaw("LTRIM(RTRIM(LOWER(item_name))) ASC")->get();
		return response()->json($item);
	}

	public function items_by_id($id)
	{
		$item = Item::where('id', $id)->first();
		$master = false;
		if ($item) {
			$item['master'] = $master;
			return response()->json($item);
		} else {
			$item = Item::on('mysql2')->with(['category', 'unit'])->where('barcode', $barcode)->first();
			if ($item) {
				$item['master'] = true;
				return response()->json($item);
			} else {
				return response()->json($item);
			}
		}
	}
	public function items_by_barcodeNew($barcode)
	{
		//$item = Item::with(['category', 'unit'])->where('barcode', $barcode)->first();
		$item = Item::where('barcode', $barcode)->first();

		$master = false;
		if ($item) {
			$item['master'] = $master;
			return response()->json($item);
		}
	}
	// public function items_by_barcode($barcode){
	// 	//$item = Item::with(['category', 'unit'])->where('barcode', $barcode)->first();
	// 	$item = Item::where('barcode', $barcode)->first();

	// 	$master = false;
	// 	if($item){
	// 		$item['master'] = $master;
	// 		return response()->json($item);	
	// 	}
	// 	else{
	// 		$barcodelog = new Barcodelog;
	// 		$barcodelog->barcode = $barcode;
	// 		$barcodelog->save();
	// 		$item = Item::on('mysql2')->with(['category', 'unit'])->where('barcode', $barcode)->first();
	// 		if($item){
	// 			$item['master'] = true;
	// 			return response()->json($item);
	// 		}else{
	// 			return response()->json($item);

	// 		}

	// 	}
	// }
	public function items_by_barcode($barcode)
	{
		$childItem = Item::where('barcode', $barcode)->first();

		if ($childItem) {
			// Check if this item is a child item
			if ($childItem->parrent) {
				// This is a child item; let's find its parent
				$parentItem = Item::find($childItem->parrent);
				if ($parentItem) {
					$parentItem['master'] = false;
					return response()->json($parentItem);
				}
			}
			// This is not a child item, return the child item itself
			$childItem['master'] = false;
			return response()->json($childItem);
		}

		// Barcode not found, log it and return a response
		$barcodelog = new Barcodelog;
		$barcodelog->barcode = $barcode;
		$barcodelog->save();

		// // Check if the barcode exists in the second database
		// $item = Item::on('mysql2')->with(['category', 'unit'])->where('barcode', $barcode)->first();

		// if ($item) {
		// 	// This is a parent item
		// 	$item['master'] = true;
		// 	return response()->json($item);
		// } else {
		// 	// Barcode not found in either database
		// 	return response()->json(['error' => 'Item not found'], 404);
		// }
	}

	public function items_by_slug($slug)
	{
		$item = Item::with(['category', 'unit'])->where('slug', '=', $slug)->first();
		$master = false;
		if ($item) {
			$item['master'] = true;
			return response()->json($item);
		} else {
			$item = Item::on('mysql2')->with(['category', 'unit'])->where('slug', '=', $slug)->first();
			if ($item) {
				$item['master'] = true;
				return response()->json($item);
			} else {
				return response()->json($item);
			}
		}
	}


	public function export($data)
	{
		//echo "<pre>";print_r($data);exit;

		$columns = array('Item Name', 'Barcode', 'Category', 'Description', 'Total Stock');
		$result = [];
		foreach ($data as $key => $row) {
			$result[] = [$row['item_name'], $row['barcode'], $row['category']['title'], $row['description'], $row['total_stock']];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}
}
