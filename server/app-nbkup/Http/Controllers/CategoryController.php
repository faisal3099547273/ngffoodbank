<?php

namespace App\Http\Controllers;

use Validator;
use App\Category;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Auth;

class CategoryController extends Controller
{
    public function __construct(){}

    public function index(Request $request){

    	if($request->has('term')){
			$category = Category::with('parent_category')
			->where('title', 'like', '%'.trim($request->term).'%')
			->orderBy('categories.created_at','DESC')
			->paginate( env('PAGINATE_LENGTH') );
			return response()->json($category);
		}
		else{
			$category = Category::with('parent_category')->orderBy('categories.created_at','DESC')->paginate( env('PAGINATE_LENGTH') );
			return response()->json($category, 200, [], JSON_PRETTY_PRINT);
		}
	}
	
	public function edit($id){
		$category = Category::find($id);
		return response()->json($category);
	}
	
	public function store(Request $request){
		$this->validate($request, [
            'title' => 'required'
        ]);

    	$category = new Category;
		$category->title = ucfirst($request->title);
		$category->parent_id = 0;
		if ($request->parent_id != '' && $request->parent_id != 'null' ) {
    		$category->parent_id = $request->parent_id;
		}
		$category->slug = str_slug($request->title);
		$category->save();

		// master category
		// add item to master db if not exists
		$master_category = Category::on('mysql2')->where('title', '=', $request->title)->first();
		if(!$master_category){
			$master_category = new Category;
			$master_category->setConnection('mysql2');
			$master_category->title = ucfirst($request->title);
			

			$master_category->parent_id = 0;
			if ($request->parent_id != '' && $request->parent_id != 'null' ) {
	    		$master_category->parent_id = $request->parent_id;
			}	

			$master_category->slug = str_slug($request->title);
			$master_category->save();

		}
		
		return response()->json(['success' => true, 'id' => $category->id, 'message' => 'Category has been added successfully']);
		
	}
	
	public function update(Request $request, $id){
		$validator = Validator::make($request->all(), [
            'title' => 'required',
            //'slug' => 'required|min:3|max:255|unique:posts,id,' . $slug,
        ]);

      
    	$category = Category::find($id);
		$category->title = ucfirst($request->title);
		if ($request->parent_id != '') {
    		$category->parent_id = $request->parent_id;
		}
		else{
			$category->parent_id = 0;
		}
		$category->slug = 'category-1133';

		$category->save();
		return response()->json(['success' => true, 'message' => 'Category has been updated successfully']);
	
	}
	
	public function delete($id){
		$category = Category::find($id);
		if($category){
			$category->deleted_by = Auth::user()->id;
			$category->save();
			$category->delete();
			return response()->json(['success' => true, 'message' => 'Category has been deleted successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'Something wrong with server please try again!']);
		}
	}

	public function getCategories($id = 0){
		
		$categories = Category::where('parent_id', 0)->with('childrenCategories')->orderBy('categories.created_at','DESC')->get();
		$categories = json_decode($categories, true);
		$result = $this->rendorCategories($categories);
		array_unshift($result, ['id' => "", 'text' => "--- Please Select ---"]);
		return response()->json($result, 200, [], JSON_PRETTY_PRINT);
	}

	public $result_array = [];
	public function rendorCategories($categories, $sub_mark=''){
		foreach ($categories as $category){
			$this->result_array[] = [
				'id' => $category['id'],
				'text' => $sub_mark.ucfirst($category['title'])
			];
			if( isset($category['children_categories']) ){
				$this->rendorCategories($category['children_categories'], $sub_mark.'—');
			}
		}
		return $this->result_array;
	}
	
}
