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
use App\ParcelReceiver;
use App\CheckIn;
use App\CheckInReson;
use App\CaseManagement;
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
use App\ReceiverPlan;
use Carbon\Carbon;
use Tymon\JWTAuth\Http\Middleware\Check;

class CheckinController extends Controller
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

	public function index(Request $request)
	{
		// return $request->all();
		try {
			if (isset($request->term) || isset($request->status) && $request->status != '') {
				$date = date('Y-m-d');
				if ($request->term) {
					$date = $request->term;
				}
				$query = CheckIn::where('check_in_date', $date)
				   ->whereHas('receiver') // only include if 'receiver' exists
                 ->whereHas('person')
				->with(['receiver' => function ($q) {
					$q->with(['receiverplan' => function ($qr) {
						$qr->where('status', 1);
					}]);
				}])->with('person')
					->orderBy('top_bottom', 'asc');
				if ($request->status || $request->status == 0) {
					$query->where('status', $request->status);
				}
			} else {
				$query = CheckIn::where('check_in_date', date('Y-m-d'))->where('status', '!=', 1)
				   ->whereHas('receiver') // only include if 'receiver' exists
    ->whereHas('person')
				->with(['receiver' => function ($q) {
					$q->with(['receiverplan' => function ($qr) {
						$qr->where('status', 1);
					}]);
				}])->with('person')->orderBy('top_bottom', 'asc');
			}
			$query = $query->paginate(env('PAGINATE_LENGTH'));

			return response()->json($query);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}



	public function CheckInPaymenDetails(Request $request)
	{

		try {

			// return $request->all();	
			$receiverFullName = '';
			if ($request->has('check_receiver_name') && $request->check_receiver_name != 'none') {
				$request->check_receiver_id = $request->check_receiver_name;
				$receivers = Receiver::with('receiver_referrer', 'person', 'referrers.person')->find($request->check_receiver_id);
				if ($receivers->Person->first_name) {
					$receiverFullName = $receivers->Person->title . " " . $receivers->Person->first_name . " " . $receivers->Person->last_name;
				} else {
					$receiverFullName = '';
				}
			} // update started
			//else if ($request->has('skipPaymentstep') && $request->skippaymentdetails != 'yes') {
			else {
				$receivers = Receiver::with('receiver_referrer', 'person', 'referrers.person')->find($request->check_receiver_id);
				if ($receivers->Person->first_name) {
					$receiverFullName = $receivers->Person->title . " " . $receivers->Person->first_name . " " . $receivers->Person->last_name;
				} else {
					$receiverFullName = '';
				}
				//return response()->json(['success' => true,  'result' => $receivers, 'message' => 'Receiver not Found']);
			} //end
			// return $receivers->receiver_referrer;


			$startOfWeek = Carbon::now()->startOfWeek(); // Monday
			$endOfWeek = Carbon::now()->endOfWeek();     // Sunday

			 $checkins = Checkin::where('receiver_id',$request->check_receiver_id)->where('status', 1)
				->whereBetween('check_in_date', [$startOfWeek, $endOfWeek])
				->first();

				if(isset($checkins->check_in_date)){

					return response()->json([
						'success' => false,
						'message' => "This client has already been served this week. Date: ".$checkins->check_in_date,

					]);
				}
				

			if(isset($receivers->receiver_referrer[0]->service_end_time)){

				 $serviceEndTime = $receivers->receiver_referrer[0]->service_end_time;

					if(Carbon::parse($serviceEndTime)->lte(Carbon::today())) {
				
						return response()->json([
						'success' => false,
						'message' => "This client's referral has expired. Please update the referral to continue.",

					]);
				 }
			}

		

			$resonType  = 'check-in';
			$query = Receiver::where('id', $request->check_receiver_id)->first();
			if (!$query) {
				return response()->json(['success' => false,  'message' => 'Receiver not Found']);
			}


			$caseMangment = CaseManagement::where('receiver_id', $request->check_receiver_id)->with('casemangementLatest')->first();


			$price = 0.00;
			$receiver_plan = ReceiverPlan::where('receiver_id', $query->id)->where('status', 1)->first();

			$receiver_plan_month = 0;
			if(isset($receiver_plan->register_date)){
         	$receiver_plan_date = $receiver_plan->register_date;
			$phrase_date = date('Y-m-d');
			$startDate = Carbon::parse($receiver_plan_date);
			$endDate = Carbon::parse($phrase_date);

			// Get total complete months between two dates
			$receiver_plan_month = $startDate->diffInMonths($endDate);
			}

		

			if ($receiver_plan_month > 3) {

				return response()->json([
					'success' => false,
					'message' => 'Plan has ended. Kindly renew to continue.',

				]);
			}

			if ($receiver_plan->title == 'standard') {

				// $check_in_plan = CheckIn::where('receiver_id', $query->id)->where('plan_id', $receiver_plan->id)->where('status', 1)->where('created_at', [
				// 	Carbon::now()->startOfWeek(), // Monday
				// 	Carbon::now()->endOfWeek(),   // Sunday
				// ])->first();

				// if ($check_in_plan) {

				// 	$price = 0.00;
				// } else {

					$price = 4.50;
				// }
			}

			if ($receiver_plan->title == 'transition') {


				$reciver = Receiver::where('id', $request->check_receiver_id)->first();

				$createdAt = Carbon::parse($reciver->created_at); // or any date
				$now = Carbon::now();

				  $monthDiff = $createdAt->diffInMonths($now);
                $price = 3.50;
				if($monthDiff == 1){
						$price = 0.00;
				}

				if($monthDiff == 2){
						$price = 2.50;
				}

				// if($monthDiff == 2){
				// 		$price = 3.50;
				// }

				// $check_in_plan = CheckIn::where('receiver_id', $query->id)->where('plan_id', $receiver_plan->id)->where('status', 1)->where('created_at', [
				// 	Carbon::now()->startOfWeek(), // Monday
				// 	Carbon::now()->endOfWeek(),   // Sunday
				// ])->first();

				// if ($check_in_plan) {

				// 	$price = 0.00;
				// } 
				
				
				// else {

				// 	$price = 2.00;
				// }
			}

			if ($receiver_plan->title == 'homeless') {
                $price = 2.50;
				// $receiver_plan_date = $receiver_plan->register_date; // your given date
				// $receiver_plan_month = Carbon::parse($receiver_plan_date)->month;

				// $givenDate = Carbon::parse($receiver_plan_date);
				// $dateAfter30Days = $givenDate->addDays(30)->toDateString();

				// $dateAfter30Days; // Output: 2025-05-28 	check_in_date

				// $check_in_plan = CheckIn::where('receiver_id', $query->id)->where('plan_id', $receiver_plan->id)->where('status', 1)
				// 	->where('check_in_date', '>=', $receiver_plan_date)
				// 	->where('check_in_date', '=<', $dateAfter30Days)
				// 	->first();


				// $price = 3.50;
				// if ($receiver_plan_month == 1 && !$check_in_plan) {

				// 	$price = 0.00;
				// }

				// if ($receiver_plan_month == 2 && !$check_in_plan) {

				// 	$price = 2.50;
				// }

				// if ($receiver_plan_month == 3 && !$check_in_plan) {

				// 	$price = 3.50;
				// }
			}

			if ($receiver_plan->title == 'special_dispensation') {

				$check_in_plan = CheckIn::where('receiver_id', $query->id)->where('status', 1)->first();

				$price = 0.00;
			}
			return response()->json(['price' => $price, 'paymentmethod' => 'cash', 'receiver_full_name' => $receiverFullName,  'plantitle' => $receiver_plan->title, 'planid' => $receiver_plan->id]);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}



	public function CheckIn(Request $request)
	{

		try {

			$receiverFullName = '';

			//return $request->all();
			if ($request->has('check_receiver_name') && $request->check_receiver_name != 'none') {
				$request->check_receiver_id = $request->check_receiver_name;
				$receivers = Receiver::with('receiver_referrer', 'person', 'referrers.person')->find($request->check_receiver_id);
				if ($receivers->Person->first_name) {
					$receiverFullName = $receivers->Person->title . " " . $receivers->Person->first_name . " " . $receivers->Person->last_name;
				} else {
					$receiverFullName = '';
				}
			} // update started
			//else if ($request->has('skipPaymentstep') && $request->skippaymentdetails != 'yes') {
			else {
				$receivers = Receiver::with('receiver_referrer', 'person', 'referrers.person')->find($request->check_receiver_id);
				if ($receivers->Person->first_name) {
					$receiverFullName = $receivers->Person->title . " " . $receivers->Person->first_name . " " . $receivers->Person->last_name;
				} else {
					$receiverFullName = '';
				}
				//return response()->json(['success' => true,  'result' => $receivers, 'message' => 'Receiver not Found']);
			} //end
			// return $request->check_receiver_id;

			$resonType  = 'check-in';
			$query = Receiver::where('id', $request->check_receiver_id)->first();
			if (!$query) {
				return response()->json(['success' => false,  'message' => 'Receiver not Found']);
			}
			$reciver_this_date_exist = CheckIn::where('receiver_id', $request->check_receiver_id)->where('check_in_date', date('Y-m-d'))->where('status', 2)->first();
			if ($reciver_this_date_exist &&  $request->reson == 'null') {

				return response()->json(['success' => false,  'message' => 'Please provide the reason for re-checkin.', 'receiver_full_name' => $receiverFullName, 'id_seen' =>  $query->id_seen, 'address_seen' =>  $query->address_seen, 'reson' => 1]);
			}


			if ($reciver_this_date_exist &&  $request->reson == null) {

				return response()->json(['success' => false,  'message' => 'Please provide the reason for re-checkin.', 'receiver_full_name' => $receiverFullName, 'id_seen' =>  $query->id_seen, 'address_seen' =>  $query->address_seen, 'reson' => 1]);
			}

			if ($reciver_this_date_exist && $request->reson || $request->reson == 'null') {
				CheckIn::where('receiver_id', $request->check_receiver_id)->where('check_in_date', date('Y-m-d'))->where('status', 2)->delete();
				$resonType  = 'recheck-in';
			}

			$reciver_this_date_exist = CheckIn::where('receiver_id', $request->check_receiver_id)->where('check_in_date', date('Y-m-d'))->first();
			if ($reciver_this_date_exist) {
				$message = 'Receiver already check in';

				if ($reciver_this_date_exist->status == 1) {
					$message = 'Receiver already served';
				}
				return response()->json(['success' => false,  'message' => $message, 'id_seen' =>  10, 'address_seen' =>  10, 'reson' => 0]);
			}

			// Start Existing Checkin receiver code block
			//  $receiver_exist = CheckIn::where('receiver_id',$request->check_receiver_id)->first();
			// if($receiver_exist){

			// 	$now = time(); // or your date as well
			// 	$your_date = strtotime($receiver_exist->check_in_date);
			// 	$datediff = $now - $your_date;
			// 	$totalday =   round($datediff / (60 * 60 * 24));

			// 	if($totalday < 14 && (!$request->reson || $request->reson == 'null')){

			// 		 $m_date = date('M  d  Y',$your_date);

			// 		return response()->json(['success' => false,  'message' => 'Already served on '.$m_date.'. Please provide reason for serving them today','id_seen' =>  $query->id_seen , 'address_seen'=>  $query->address_seen,'reson' => 1]);

			// 	}

			// }

			// if($query->type_name != 'standered' && $request->reson == 'null'){

			// 	return response()->json(['success' => false,  'message' => 'This is a temporary recipient. Please provide the reason for serving them again today.','id_seen' =>  $query->id_seen , 'address_seen'=>  $query->address_seen,'reson' => 1]);

			// }

			// if($query->type_name != 'standered' &&  $request->reson == null){
			// 	return response()->json(['success' => false,  'message' => 'This is a temporary recipient. Please provide the reason for serving them again today.','id_seen' =>  $query->id_seen , 'address_seen'=>  $query->address_seen,'reson' => 1]);

			// }


			// if(!$request->reson || $request->reson == 'null'){
			// 	if($query->id_seen != 1 || 	$query->address_seen != 1){


			// 		return response()->json([
			// 			'success' => false,  
			// 			'message' => 'Receiver ID or Address has not been seen!',
			// 			'id_seen' => $query->id_seen==1?$query->id_seen:0,//$query->id_seen, 
			// 			'address_seen'=> $query->address_seen ==1?$query->address_seen:0,//$query->address_seen, 
			// 			'reson' => 1,
			// 			'receiver_id' => $request->check_receiver_id,
			// 		]);

			// 	}
			// }


			// return $request->all();
			// if($request->id_seen != 'null'){

			// 	$query->id_seen = 1;
			// }


			// if($request->address_seen !='null'){

			// 	$query->address_seen = 1;
			// }

			// $query->save();

			// End Existing Checkin receiver code block

			// return $query;
			$topBottom = 1;
			$checkIn = CheckIn::where('check_in_date', date('Y-m-d'))->orderBy('top_bottom', 'desc')->first();
			if ($checkIn) {

				$topBottom = 	$checkIn->top_bottom + 1;
			}


			$caseMangment = CaseManagement::where('receiver_id', $request->check_receiver_id)->with('casemangementLatest')->first();


			$price = 0.00;
			$receiver_plan = ReceiverPlan::where('receiver_id', $query->id)->where('status', 1)->first();

			$receiver_plan_date = $receiver_plan->register_date;
			$phrase_date = date('Y-m-d');
			$startDate = Carbon::parse($receiver_plan_date);
			$endDate = Carbon::parse($phrase_date);

			// Get total complete months between two dates
			$receiver_plan_month = $startDate->diffInMonths($endDate);

			if ($receiver_plan_month > 3) {

				return response()->json([
					'success' => false,
					'message' => 'Plan has ended. Kindly renew to continue.',

				]);
			}

			if ($receiver_plan->title == 'standard') {

				// $check_in_plan = CheckIn::where('receiver_id', $query->id)->where('plan_id', $receiver_plan->id)->where('status', 1)->where('created_at', [
				// 	Carbon::now()->startOfWeek(), // Monday
				// 	Carbon::now()->endOfWeek(),   // Sunday
				// ])->first();

				// if ($check_in_plan) {

				// 	$price = 0.00;
				// } else {

					$price = 4.50;
				// }
			}

			if ($receiver_plan->title == 'transition') {

				// $check_in_plan = CheckIn::where('receiver_id', $query->id)->where('plan_id', $receiver_plan->id)->where('status', 1)->where('created_at', [
				// 	Carbon::now()->startOfWeek(), // Monday
				// 	Carbon::now()->endOfWeek(),   // Sunday
				// ])->first();

				// if ($check_in_plan) {

				// 	$price = 0.00;
				// } else {

				// 	$price = 2.00;
				// }

				$reciver = Receiver::where('id', $request->check_receiver_id)->first();

				$createdAt = Carbon::parse($reciver->created_at); // or any date
				$now = Carbon::now();

				  $monthDiff = $createdAt->diffInMonths($now);
                $price = 3.50;
				if($monthDiff == 1){
						$price = 0.00;
				}

				if($monthDiff == 2){
						$price = 2.50;
				}
			}

			if ($receiver_plan->title == 'homeless') {

				// $receiver_plan_date = $receiver_plan->register_date; // your given date
				// $receiver_plan_month = Carbon::parse($receiver_plan_date)->month;

				// $givenDate = Carbon::parse($receiver_plan_date);
				// $dateAfter30Days = $givenDate->addDays(30)->toDateString();

				// $dateAfter30Days; // Output: 2025-05-28 	check_in_date

				// $check_in_plan = CheckIn::where('receiver_id', $query->id)->where('plan_id', $receiver_plan->id)->where('status', 1)
				// 	->where('check_in_date', '>=', $receiver_plan_date)
				// 	->where('check_in_date', '=<', $dateAfter30Days)
				// 	->first();


				// $price = 3.50;
				// if ($receiver_plan_month == 1 && !$check_in_plan) {

				// 	$price = 0.00;
				// }

				// if ($receiver_plan_month == 2 && !$check_in_plan) {

				// 	$price = 2.50;
				// }

				// if ($receiver_plan_month == 3 && !$check_in_plan) {

				// 	$price = 3.50;
				// }
					$price = 2.00;

			}

			if ($receiver_plan->title == 'special_dispensation') {

				$check_in_plan = CheckIn::where('receiver_id', $query->id)->where('status', 1)->first();

				$price = 0.00;
			}




			$data = [
				'receiver_id' => $query->id,
				'person_id' => $query->person_id,
				'check_in_date' => date('Y-m-d'),
				'top_bottom' => $topBottom,
				'status' => 0,
				'plan_id' => $receiver_plan->id,
				'payment_method' => $request->payment_method,
				'price' => $price
			];


			$checkinSave = CheckIn::create($data);
			if ($request->reson && $request->reson != 'null') {

				$resons = [
					'check_in_id' => $checkinSave->id,
					'type' => $resonType,
					'description' => $request->reson,
				];
				CheckInReson::create($resons);
			}
			return response()->json(['success' => true, 'receiver_full_name' => $receiverFullName,  'message' => 'Receiver successfully check in', 'reson' => 0]);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}

	public function checkDetail($id)
	{

		try {


			$checkin_detail = CheckIn::find($id);

			return response()->json($checkin_detail);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}


	public function receiverDetail($id)
	{

		try {

			$receivers = Receiver::with('receiver_referrer', 'person', 'location', 'referrers.person')->find($id);
			if (!$receivers) {

				return response()->json(['success' => false,  'message' => 'Receiver not Found']);
			}
			$receivers->individual_receivers = $receivers->individual_receivers == null ? '' : $receivers->individual_receivers;
			return response()->json(['success' => true,  'message' => 'Receiver not Found', 'data' => $receivers]);
			// return response()->json(['success' => true,  'message' => 'Receiver successfully moved up']); 

		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}

	public function stepUp($id, $date)
	{

		// return $date;

		try {

			$first_checkIn = CheckIn::find($id);
			$Ch_first_top_bottom = $first_checkIn->top_bottom;
			if ($Ch_first_top_bottom - 1 <= 0) {

				return response()->json(['success' => true,  'message' => 'Receiver is already at the top']);
			}

			for ($i = 1; $i <= $Ch_first_top_bottom; $i++) {

				$second_checkIn = CheckIn::where('top_bottom', $Ch_first_top_bottom - $i)->where('check_in_date', $date)->first();
				if ($second_checkIn) {
					break;
				}
			}

			if (!$second_checkIn) {

				return response()->json(['success' => true,  'message' => 'Receiver is already at the top']);
			}
			$first_checkIn->top_bottom = $second_checkIn->top_bottom;
			$first_checkIn->check_in_client = NULL;
			$first_checkIn->save();
			$second_checkIn->top_bottom = $Ch_first_top_bottom;
			$second_checkIn->check_in_client = NULL;

			$second_checkIn->save();

			return response()->json(['success' => true,  'message' => 'Receiver successfully moved up']);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}

	public function stepDown($id, $date)
	{

		// return $date;

		try {

			$first_checkIn = CheckIn::find($id);
			$Ch_first_top_bottom = $first_checkIn->top_bottom;
			for ($i = 1; $i <= $Ch_first_top_bottom; $i++) {

				$second_checkIn = CheckIn::where('top_bottom', $Ch_first_top_bottom + $i)->where('check_in_date', $date)->first();
				if ($second_checkIn) {
					break;
				}
			}

			if (!$second_checkIn) {

				return response()->json(['success' => true,  'message' => 'Receiver is already at the bottom']);
			}
			$first_checkIn->top_bottom = $second_checkIn->top_bottom;
			$first_checkIn->check_in_client = NULL;

			$first_checkIn->save();
			$second_checkIn->top_bottom = $Ch_first_top_bottom;
			$second_checkIn->check_in_client = NULL;

			$second_checkIn->save();

			return response()->json(['success' => true,  'message' => 'Receiver successfully moved down']);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}


	public function checkInStatus($id, $status)
	{

		// return $status;
		try {

			$checkIn = CheckIn::find($id);
			//  return $checkIn->receiver_id;
			if ($checkIn->status == 1) {

				return response()->json(['success' => true,  'message' => 'Already served.']);
			}

			if ($checkIn->status == 2) {

				return response()->json(['success' => true,  'message' => 'Sorry, the receiver has already completed checking out.']);
			}

			if ($status == 1) {

				$message = 'Receiver successfully served';
			} else {
				$message = 'Receiver successfully checked out';
			}
			$checkIn->status = $status;
			$checkIn->check_in_date = date('Y-m-d');
			$checkIn->save();
			if ($status == 1) {

				$parcelReciver = [

					'receiver_id' => $checkIn->receiver_id,
					// 'person_id' => $checkIn->person_id,
					'check_in_id' => $id,
					'parcel_qty' => 1,
					'parcel_qty' => 1,
					'items_type' => 1,
					'type' => 'collection',
					'status' => 1,
					'receipt_no' => time(),
					'delivery_date' => date('Y-m-d'),
					'delivery_date' => date('Y-m-d'),
				];


				ParcelReceiver::create($parcelReciver);
			}


			return response()->json(['success' => true,  'message' => $message]);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}


	public function checkinTop($id, $date)
	{

		try {

			$first_checkIn = CheckIn::find($id);
			$Ch_first_top_bottom = $first_checkIn->top_bottom;
			$second_checkIn = CheckIn::where('check_in_date', $date)->orderBy('top_bottom', 'asc')->first();

			if ($id == $second_checkIn->id) {
				return response()->json(['success' => true,  'message' => 'Receiver is already at the top']);
			}
			$first_checkIn->top_bottom = $second_checkIn->top_bottom;
			$first_checkIn->check_in_client = NULL;

			$first_checkIn->save();
			$second_checkIn->check_in_client = NULL;

			$second_checkIn->top_bottom = $Ch_first_top_bottom;
			$second_checkIn->save();


			return response()->json(['success' => true,  'message' => 'Receiver successfully moved to the top']);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}

	public function checkinBottom($id, $date)
	{

		try {

			$first_checkIn = CheckIn::find($id);
			$Ch_first_top_bottom = $first_checkIn->top_bottom;
			$second_checkIn = CheckIn::where('check_in_date', $date)->orderBy('top_bottom', 'desc')->first();

			if ($id == $second_checkIn->id) {
				return response()->json(['success' => true,  'message' => 'Receiver is already at the bottom']);
			}
			$first_checkIn->top_bottom = $second_checkIn->top_bottom;
			$first_checkIn->check_in_client = NULL;
			$first_checkIn->save();
			$second_checkIn->top_bottom = $Ch_first_top_bottom;
			$second_checkIn->check_in_client = NULL;
			$second_checkIn->save();


			return response()->json(['success' => true,  'message' => 'Receiver successfully moved to the bottom']);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}


	public function deleteCheckin($id)
	{

		try {

			$checkIn = CheckIn::where('id', $id)->delete();
			$ParcelReceiver = ParcelReceiver::where('check_in_id', $id)->delete();
			return response()->json(['success' => true,  'message' => 'Checked in receiver successfully deleted']);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}


	public function checkInCount($date)
	{

		try {

			$totalServed = CheckIn::where('check_in_date', $date)->where('status', 1)->count();
			$totalCheckIn = CheckIn::where('check_in_date', $date)->count();
			$totalCheckout = CheckIn::where('check_in_date', $date)->where('status', 2)->count();

			$response = [
				'success' => true,
				'totalserved' => $totalServed,
				'totalCheckin' => $totalCheckIn,
				'totalCheckout' => $totalCheckout,
			];
			return response()->json($response);
		} catch (\Exception $e) {
			return response()->json($e->getMessage());
		}
	}

	public function ID()
	{

		$id = Person::orderBy('id', 'desc')->first();

		$UID = $id->id + 1;
		return response()->json($UID);
	}


	public function getID()
	{

		// $person = Person::where('type', 'receiver')->get();
		$query = Receiver::get();
		$i = 0;
		$person_arr = [];
		$person_arr[$i]['id'] = '';
		// $person_arr[$i]['text'] = '';
		foreach ($query as $key => $location) {
			$i++;
			$person_arr[$i]['id'] = $location->id;
			$person_arr[$i]['text'] = $location->id;
		}
		return response()->json($person_arr);
	}
}
