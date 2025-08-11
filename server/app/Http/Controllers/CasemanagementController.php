<?php

namespace App\Http\Controllers;

use Validator;
use App\Receiver;
use App\Referrer;
use App\Person;
use App\ReceiverReferrer;
use App\Schedule;
use App\Company;
use App\Ward;
use App\Location;
use App\CaseManagement;
use App\CaseManagementActions;
use App\CheckInReson;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Auth;

use Illuminate\Support\Facades\Mail;
use App\Mail\ReceiverByReferrerAdminMail;
use App\Mail\OrganisationAdvisorInformationMail;
use App\Mail\RefferalApprovalMail;
use App\Mail\ReferralReminder;

class CasemanagementController extends Controller
{
	protected $notificationController;
	protected $personController;
	public function __construct(PersonController $personController, NotificationController $notificationController)
	{
		$this->notificationController = $notificationController;
		$this->personController = $personController;
	}
	public function updateReferral($id = '')
	{
		if ($id == '') {
			$receivers = DB::table('receivers')->get()->toArray();
			foreach ($receivers as $val) {
				$receiver = Receiver::find($val->id);
				if ($receiver) {
					$refferral = DB::table('receiver_referrer')->where('receiver_id', $val->id)
						->where(function ($q) {
							return $q->where('status', 1)->orWhere('admin_approval', 0);
						})->orderBy('service_start_time', 'DESC')->get()->first();
					if (!empty($refferral) && $refferral->service_start_time !== NULL) {
						$receiver->referral_start_date = $refferral->service_start_time;
					} else {
						$receiver->referral_start_date = NULL;
					}
					$receiver->save();
				}
			}
		} else {
			$receiver = Receiver::find($id);
			if ($receiver) {
				$refferral = DB::table('receiver_referrer')->where('receiver_id', $id)
					->where(function ($q) {
						return $q->where('status', 1)->orWhere('admin_approval', 0);
					})->orderBy('service_start_time', 'DESC')->get()->first();
				if (!empty($refferral) && $refferral->service_start_time !== NULL) {
					$receiver->referral_start_date = $refferral->service_start_time;
				} else {
					$receiver->referral_start_date = NULL;
				}
				$receiver->save();
			}
		}
	}

	public function index(Request $request){
		// return $request->all();
		try {
		
			// return $request->all();
			if(isset($request->term) || isset($request->review)){
				$query = CaseManagement::with('receiver')->with('casemangement')->with('person');
			
				if($request->term && $request->review){
					$period = $request->review ;// 10;//90 for 3 months, 180 for 6 months
			
					$until = strtotime( 'now' );
					$from = strtotime( "-$period days" );
			
					$start_date = date('Y-m-d',$from);
					$end_date = date('Y-m-d',$until);
					
					$query = $query->where('receiver_id',$request->term)->where('review',0)->whereDate('created_at','>=',$start_date)->whereDate('created_at','<=',$end_date);
				
					if($request->term){
						$term = $request->term;
						$try = CaseManagement::where('receiver_id',$request->term)->first();
						if($try){
	
							$query = $query->where('receiver_id',$request->term);
						}else{
							$query = $query->whereHas('person',function($q) use ($term){
								$q->where('first_name', 'LIKE', '%' . $term . '%')
								->orWhere('last_name', 'like', '%'.$term.'%');
							});
						}
					}
					
				}
				elseif($request->review){
					
					$period = $request->review ;// 10;//90 for 3 months, 180 for 6 months
			
					$until = strtotime( 'now' );
					$from = strtotime( "-$period days" );
			
					$start_date = date('Y-m-d',$from);
					$end_date = date('Y-m-d',$until);
					$query = $query->where('review',0)->whereDate('created_at','>=',$start_date)->whereDate('created_at','<=',$end_date);
				}
				elseif($request->term){

					$term = $request->term;
					$try = CaseManagement::where('receiver_id',$request->term)->first();
					if($try){

						$query = $query->where('receiver_id',$request->term);
					}else{
						$query = $query->whereHas('person',function($q) use ($term){
							$q->where('first_name', 'LIKE', '%' . $term . '%')
							->orWhere('last_name', 'like', '%'.$term.'%');
						});
					}
					
				}else{

					$query = CaseManagement::with('receiver')->with('casemangement')->with('person');
				}
				
				$query = $query->orderBy('receiver_id','desc');
				
				
			}else{

				$query = CaseManagement::with('receiver')->with('casemangement')->with('person')->orderBy('receiver_id','desc');
			}
				$query = $query->paginate(env('PAGINATE_LENGTH'));
				//$query = DB::getQueryLog();
				//$query = end($query);
				
				return response()->json($query);
			} catch (\Exception $e) {
				return response()->json($e->getMessage());

			}


	}


	public function action($id){

			// return $request->all();
		try {
			if(isset($request->term)){
				$query = CaseManagementActions::where('case_management_id',$id)->with('person')->orderBy('top_bottom','asc');
			}else{

				$query = CaseManagementActions::where('case_management_id',$id)->with('person')->orderBy('id','asc');
			}
				$query = $query->paginate(env('PAGINATE_LENGTH'));
				//$query = DB::getQueryLog();
				//$query = end($query);
				
				return response()->json($query);
			} catch (\Exception $e) {
				return response()->json($e->getMessage());

			}
	}


	public function viewReceiver($id){

		try {
			
				$query = CaseManagement::find($id);
				$id = $query->receiver_id;
			
				$receivers = Receiver::with('receiver_referrer','person','location', 'referrers.person')->find($id);
				$receivers->individual_receivers = $receivers->individual_receivers == null ? '' : $receivers->individual_receivers;
				
				return response()->json($receivers);
			} catch (\Exception $e) {
				return response()->json($e->getMessage());

			}

	}


	
	public function delete($id){

		try {
			$CaseManagement = CaseManagement::where('id',$id)->first();
			$receiver_id = $CaseManagement->receiver_id;

			$receiver = Receiver::find($receiver_id);
			$receiver->extra_help = 0;
			$receiver->save();
			 
			$CaseManagement = CaseManagement::where('id',$id)->delete();
			$CaseManagementActions = CaseManagementActions::where('case_management_id',$id)->delete();
		    return response()->json(['success' => true,  'message' => 'Receiver case successfully deleted']); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }
	}





	public function reciverID($id){

		try {

			$query = CaseManagement::find($id);
			$id = $query->receiver_id;
		
			$receivers = Receiver::with('person','location', 'referrers.person')->find($id);
		    return response()->json($receivers); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }

	}



	public  function addAction(Request $request){

		try {
			$action  = new CaseManagementActions();
			$action->case_management_id = $request->caseMangement_id;
			$action->person_id = Auth::user()->person_id;
			$action->date = date('Y-m-d');
			$action->action = $request->description;
			$action->title = $request->title;
			$action->review_month = $request->review_month;
			$action->save();
			$query = CaseManagement::find($request->caseMangement_id);
			$query->review = 1;
			$query->save();
		    return response()->json(['success' => true,  'message' => 'Action successfully added']); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }
	}


	public function caseView($id){

		try {
			
			$action = CaseManagementActions::with('person')->where('id',$id)->with(['casemangement' => function($query){

				return $query->with('person');
			}])->first();

			return response()->json($action);

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }
	}
	
	
	
	public function caseEdit($id){
		try {
			
			$action = CaseManagementActions::find($id);

			return response()->json($action);

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }

	}


	public function caseUpdate(Request $request){
		try {
			
			$action = CaseManagementActions::find($request->action_caseMangement_id);
			$action->action = $request->action_description;
			$action->title = $request->action_title;
			$action->review_month = $request->action_review_month;
			$action->save();

			return response()->json(['success' => true,  'message' => 'Action successfully updated']); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }

	}


	
	public function receiverReview($review){
		try {

			$review = $review;
			$date = date("Y-m-d", strtotime("-".$review." months"));
			$receiver = CaseManagement::where('review',0)->where('created_at','<',$date)->with('person')->with('receiver')->get();


			return response()->json(['success' => true,  'message' => 'Action successfully updated', 'data' => $receiver ]); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }

	}

	public function receiverReviewCase($id){
		try {

			
			$receiver = CaseManagement::where('id',$id)->with('person')->with('receiver')->get();


			return response()->json(['success' => true,  'message' => 'Action successfully updated', 'data' => $receiver ]); 

	   } catch (\Exception $e) {
		   return response()->json($e->getMessage());

	   }

	}

	
}
