<?php

namespace App\Http\Controllers;

use Validator;
use App\Receiver;
use App\Referrer;
use App\Parcel;
use App\Person;
use App\Company;
use App\ParcelReceiver;
use App\ReceiverReferrer;
use App\Schedule;
use App\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Auth;

class ScheduleController extends Controller{
	
	public function need_schedule(Request $request){
		$receiver = Receiver::has('schedulereferrers')->with(['person', 'schedulereferrers.person','location'])->whereHas('person', function ($query) {
			return $query->where('status',1);
		});	
		if($request->has('delivery_type') && $request->delivery_type !== '' && $request->delivery_type != 'delivery&collection'){
			$receiver = $receiver->where('delivery_required', '=', ($request->delivery_type == 'delivery' ? 1 : 0));
		}
		if($request->has('location_id') && $request->location_id !== '' && $request->delivery_type !== 'delivery'){
			$receiver = $receiver->where('location_id', '=', ($request->location_id));
		}
		$receiver = $receiver->paginate( env('PAGINATE_LENGTH') );
		return response()->json($receiver);
	}

	public function need_schedule_receiver($id){
		$receiver = Receiver::where('id', $id)->has('schedulereferrers')->with(['person', 'schedulereferrers.person'])->whereHas('person', function ($query) {
			return $query->where('status', '=', 1);
		})->paginate( env('PAGINATE_LENGTH') );
		return response()->json($receiver);
	}


	public function week_deliveries_count(){
		$from = date('Y-m-d');
		$to = date('Y-m-d', strtotime($from. ' + 7 days')); 
		$count = Schedule::has('receiver_referrer.receiver')->whereBetween('schedule_date', [$from, $to])->count();
		return response()->json($count);
	}

	public function schedule($id, Request $request){
		//return response()->json($request->all());
		$receiver = Receiver::find($id);
		$schedule_dates = [];
		if($receiver){

			$receiver_schedule = DB::table('receivers')
	            ->join('receiver_referrer', 'receivers.id', '=', 'receiver_referrer.receiver_id')
	            ->join('schedules', 'receiver_referrer.id', '=', 'schedules.receiver_referrer_id')
	            ->where('receivers.id', $receiver->id)
	            ->where('schedules.deleted_at', NULL)
	            ->select('schedules.*')
	            ->where('schedules.status', 0)
	            ->get();

	        if(!empty($receiver_schedule)){
	        	foreach ($receiver_schedule as $key => $date) {
	        		$schedule_dates[] = $date->schedule_date;
	        	} 
	        }
			$referrer = $receiver->activereferrers->toArray();
			if(!empty($referrer)){
				$receiver_referrer_id = $referrer[0]['pivot']['id'];
				$service_end_time = $referrer[0]['pivot']['service_end_time'];
				$service_start_time = $referrer[0]['pivot']['service_start_time'];
				$referrer_id = $referrer[0]['id'];
				$schedule_start_date = strtotime($request->schedule_start_date); // Convert to Unix timestamp
				$service_start_time = strtotime($service_start_time); // Convert to Unix timestamp
				$service_end_timeN = strtotime($service_end_time);
				/*$end_time  = date('Y-m-d', strtotime("+$request->delivery_gap weeks", strtotime($request->schedule_start_date)));*/
				// if( ($request->schedule_start_date < $service_start_time) || ($request->schedule_start_date > $service_end_time ) ){
				if( ($schedule_start_date < $service_start_time) || ($schedule_start_date > $service_end_timeN ) ){
					return response()->json(['success' => false, 'message' => 'Schedule start date must be in between service period']);
				}
				else{
					//$receiver->delivery_gap =  $request->delivery_gap;
					//$receiver->schedule_start_date =  $request->schedule_start_date;
					$receiver->activereferrers()->sync([$referrer_id => ['delivery_gap' => $request->delivery_gap, 'schedule_start_date' => $request->schedule_start_date ]]);
					//$receiver->save();
					/*$schedule = Schedule::where('status', 0)->where('receiver_referrer_id', $receiver_referrer_id)->delete();*/
					//$schedule->delete();
					// removed dates 
					$remove_dates = [];
					if($request->has('schedule_remove_dates') && !empty($request->schedule_remove_dates)){
						foreach($request->schedule_remove_dates as $date){
							$remove_dates[] = date('Y-m-d', strtotime($date));
						}
					} 
					// end removed dates
					$start_from = $request->schedule_start_date;
					$end_to = $service_end_time;
					while( strtotime($start_from) <= strtotime($end_to) ){
						$schedule_date = date('Y-m-d', strtotime($start_from));
						$start_from = date ("Y-m-d", strtotime("+".$request->delivery_gap." day", strtotime($start_from)));
						if(!in_array($schedule_date, $schedule_dates) && in_array($schedule_date, $remove_dates)){
							$schedule = new Schedule;
							$schedule->receiver_referrer_id = $receiver_referrer_id;
							$schedule->schedule_date = $schedule_date;
							$schedule->save();
						}
					}
					return response()->json(['success' => true, 'message' => 'Receiver has been successfully scheduled']);
				}
			}
			else{
				return response()->json(['success' => false, 'message' => 'No referrer found']);
			}
			
		}
		else{
			return response()->json(['success' => false, 'message' => 'No record found']);
		}		
	}

	public function delivered(Request $request){
		// return $request->all();
		/*$query = Schedule::with(['receiver_referrer.receiver.person', 'parcel_receiver', 'receiver_referrer.receiver.received_parcel', 'receiver_referrer.receiver.received_parcel_max']);*/

		$query = Schedule::with(['parcel_receiver.receiver.person', 'receiver_referrer', 'parcel_receiver.parcel','parcel_receiver.receiver.received_parcel', 'parcel_receiver.receiver.received_parcel_max','parcel_receiver.location'])->whereHas('receiver_referrer.receiver.person', function ($query) {
			return $query->where('status', '=', 1);
		});

		if($request->has('schedule_date') && $request->schedule_date != ''){
			if($this->getScheduleType() == 1){
				$StartDate = $this->getMonday($request->schedule_date);
				$EndDate = date('Y-m-d', strtotime($StartDate. ' + 7 days'));
				$query = $query->whereBetween('schedule_date', [$StartDate, $EndDate]);
			}else{
				$query = $query->where('schedule_date', $request->schedule_date);
			}
		}

		$query = $query->whereHas('parcel_receiver', function (Builder $query) use ($request) {
		    $query->where('status', 1);
			if($request->has('delivery_type') && $request->delivery_type !== '' && $request->delivery_type !== 'delivery&collection'){
			     $query->where('type', $request->delivery_type);
				// $query->where('type', 'delivery');
			}
		});
		if($request->has('location_id') && $request->location_id !== '' && $request->delivery_type !== 'delivery'){
			// return response()->json('ues');
			$query = $query->whereHas('parcel_receiver', function (Builder $query) use ($request) {
				return $query->where('location_id', '=', ($request->location_id));
			});
		}

		if(Auth::user()->user_role_id == 6){
			$query = $query->whereHas('parcel_receiver', function (Builder $query) use ($request) {
				$query->where('parcel_carrier', Auth::user()->id);
			});
		}

		$query = $query->orderBy('schedule_date');
		$query = $query->paginate( env('PAGINATE_LENGTH') );
		return response()->json($query);
	}


	function getMonday($date = null){		
		$date = new \DateTime($date);
		$date->setTime(0, 0, 0);
		if ($date->format('N') == 1) {
			$newdate = $date;
		} else {
			$newdate = $date->modify('last monday');
		}
		return $newdate->format('Y-m-d');
	}
	function getScheduleType(){
		$user = Auth::user();		
		$company = Company::find($user->person->company_id);
		$schedule_type = 0;
		if($company){
			$schedule_type = $company->schedule_type;
		}
		return $schedule_type;
	}
	public function todo(Request $request){
		$schedule_type = 1;
		$query = Schedule::with(['receiver_referrer.receiver.person','receiver_referrer.receiver.location', 'receiver_referrer.receiver.received_parcel', 'receiver_referrer.receiver.received_parcel_max'])->whereHas('receiver_referrer.receiver.person', function ($query) {
			return $query->where('status', '=', 1);
		})->with(['receiver_referrer.receiver.totalParcelCount'])->with(['receiver_referrer.receiver' => function($query){

			$query->withcount('total_parcel_received')->withCount('total_parcel_cancled');
		}]);
	//    })->with(['receiver_referrer.totalSchedule']);
		// 
		if($request->has('delivery_type') && $request->delivery_type !== '' && $request->delivery_type != 'delivery&collection'){
			$query = $query->whereHas('receiver_referrer.receiver', function (Builder $query) use ($request) {
				return $query->where('delivery_required', '=', ($request->delivery_type == 'delivery' ? 1 : 0));
			});
		}
		if($request->has('location_id') && $request->location_id !== '' && $request->delivery_type !== 'delivery'){
			// return response()->json('ues');
			$query = $query->whereHas('receiver_referrer.receiver', function (Builder $query) use ($request) {
				return $query->where('location_id', '=', ($request->location_id));
			});
		}
		if($request->has('schedule_date') && $request->schedule_date != ''){
			if($this->getScheduleType() == 1){
				$StartDate = $this->getMonday($request->schedule_date);
				$EndDate = date('Y-m-d', strtotime($StartDate. ' + 6 days'));
				$query = $query->whereBetween('schedule_date', [$StartDate, $EndDate]);
			}else{
				$query = $query->where('schedule_date', $request->schedule_date);
			}
		}

		$query = $query->where('status', 0);
		$query = $query->orderBy('schedule_date');
		if( $request->has('printer_type') ){
			$query = $query->get()->toArray();
			if($request->printer_type == 'thermal'){
				return response()->json([
			        'invoice' => view('packing-thermal-invoice', [ 'data' => $query ])->render()
			    ]);
			}
			else{
				return response()->json([
			        'invoice' => view('packing-invoice', [ 'data' => $query ])->render()
			    ]);
			}
			
		}
		else if($request->has('type') && $request->type == 'export' ){
			$result = $query->get()->toArray();
			$response = $this->export_todo( $result );
			return response()->json($response);exit;
		}
		else{
			$query = $query->paginate( env('PAGINATE_LENGTH') );
			return response()->json($query);
		}
	}

	public function need_delivery(Request $request){
		$query = Schedule::with(['parcel_receiver.receiver.person','parcel_receiver.receiver.location','parcel_receiver.parcel','receiver_referrer', 'parcel_receiver.receiver.received_parcel', 'parcel_receiver.receiver.received_parcel_max', 'parcel_receiver.parcel_carrier.person'])->has('receiver_referrer')->whereHas('parcel_receiver.receiver.person', function ($query) {
			return $query->where('status', '=', 1);
		});	
		$query = $query->whereHas('parcel_receiver', function (Builder $query) use ($request) {
			if($request->has('delivery_type') && $request->delivery_type !== '' && $request->delivery_type !== 'delivery&collection'){
				$query->where('type', $request->delivery_type);
			}
			
			
			$query->where(function($query){
				$query->where('status', 0)->orWhere('status', 4);
				// ->orWhere('status', 2)
			});
		});
		if($request->has('location_id') && $request->location_id !== '' && $request->delivery_type !== 'delivery'){
			// return response()->json('ues');
			$query = $query->whereHas('parcel_receiver.receiver', function (Builder $query) use ($request) {
				return $query->where('location_id', '=', ($request->location_id));
			});
		}
		if(Auth::user()->user_role_id == 6){
			$query = $query->whereHas('parcel_receiver', function (Builder $query) use ($request) {
				$query->where('parcel_carrier', Auth::user()->id);
			});
		}
		$query = $query->where('status', 1);
		$query = $query->orderBy('schedule_date');
		
		if($request->has('schedule_date') && $request->schedule_date != '' && $request->schedule_date != 'count'){
			if($this->getScheduleType() == 1){
				$StartDate = $this->getMonday($request->schedule_date);
				$EndDate = date('Y-m-d', strtotime($StartDate. ' + 7 days'));
				$query = $query->whereBetween('schedule_date', [$StartDate, $EndDate]);
			}else{
				$query = $query->where('schedule_date', $request->schedule_date);
			}
		}

		if( $request->has('printer_type') ){
			$query = $query->get()->toArray();
			// return view('need-delivery-invoice', [ 'data'=> $query ] );
			if($request->printer_type == 'thermal'){
				return response()->json([
			        'invoice' => view('need-delivery-thermal-invoice', [ 'data' => $query ])->render()
			    ]);
			}
			else{
				return response()->json([
			        'invoice' => view('need-delivery-invoice', [ 'data' => $query ])->render()
			    ]);
			}
			
		}
		else if($request->has('type') && $request->type == 'export'){
			$result = $query->get()->toArray();
			$response = $this->export_need_delivery( $result );
			return response()->json($response);exit;
		}
		else{
			if($request->has('schedule_date') && $request->schedule_date == 'count'){
				$from = date('Y-m-d');
				$to = date('Y-m-d', strtotime($from. ' + 7 days')); 
				$query = $query->whereBetween('schedule_date', [$from, $to])->count();
				$query = array('count' => $query);
			}
			else{
				$query = $query->paginate( env('PAGINATE_LENGTH') );
			}
			return response()->json($query);
		}

	}

	public function rollover(Request $request){
		// return $request->delivery_type;
		$date = date('Y-m-d');
		if($this->getScheduleType() == 1){
			$date = date('Y-m-d', strtotime($this->getMonday($date)));
		}
		$query = Schedule::with(['parcel_receiver.receiver.person', 'receiver_referrer.receiver.person', 'parcel_receiver.receiver.received_parcel', 'parcel_receiver.receiver.received_parcel_max'])->has('receiver_referrer.receiver.person')->whereHas('receiver_referrer.receiver.person', function ($query) {
			return $query->where('status', '=', 1);
		});	
		// if(isset($_GET['delivery_type']) && $_GET['delivery_type'] !== ''){
		// 	$query = $query->whereHas('parcel_receiver', function (Builder $query) use ($request) {
		// 		$query->where('type', $_GET['delivery_type']);
		// 	});
		// }
		if(isset($request->delivery_type) && $request->delivery_type !== '' && $request->delivery_type !== 'delivery&collection'){
			$query = $query->whereHas('parcel_receiver', function (Builder $query) use ($request) {
				$query->where('type',$request->delivery_type);
			});
		}
		
		// $query = $query->whereDate('schedule_date', '<', $date);
		$query = $query->WhereHas('parcel_receiver', function (Builder $query) use ($request, $date) {
		    $query->where('status', 2);
		});
		$query = $query->orderBy('schedule_date', 'DESC');
		$query = $query->paginate( env('PAGINATE_LENGTH') );
		return response()->json($query);
	}	

	public function rollover_todo($id){
		$schedule = Schedule::find($id);
		if($schedule){
			$schedule->schedule_date = date('Y-m-d');
			$schedule->save();
			return response()->json(['success' => true, 'message' => 'Successfully updated']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'No record found']);
		}
	}

	public function rollover_need_delivery($id){
		$parcelreceiver = ParcelReceiver::find($id);
		if($parcelreceiver){
			$parcelreceiver->status = 0;
			$parcelreceiver->received_by = '';
			$parcelreceiver->delivered_by = '';
			$parcelreceiver->delivery_date = NULL;
			$parcelreceiver->save();
			$schedule = Schedule::find($parcelreceiver->schedule_id);
			if($schedule){
				$schedule->schedule_date = date('Y-m-d');
				$schedule->save();
			}
			return response()->json(['success' => true, 'message' => 'Record has been updated successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'No record found']);
		}


	}

	public function scheduled($id, $respinseJSON = true){
		// get receiver id from receiver_referal table
		// then join 3 table receiver / receiver_refeeral / schedule
		$receiver_referrer = ReceiverReferrer::find($id);
		$receiver = DB::table('receivers')
            ->join('persons', 'receivers.person_id', '=', 'persons.id', 'LEFT')
			->join('receiver_referrer', 'receivers.id', '=', 'receiver_referrer.receiver_id')
            ->join('schedules', 'receiver_referrer.id', '=', 'schedules.receiver_referrer_id')
            ->join('parcel_receiver', 'parcel_receiver.id', '=', 'schedules.parcel_receiver_id', 'LEFT')
            ->where('receivers.id', $receiver_referrer->receiver_id)
            ->where('schedules.deleted_at', NULL)
			->where('persons.status', 1)
            ->orderBy('schedules.schedule_date', 'asc');
            if(  Auth::user()->user_role_id == 5 ){
            	$receiver = $receiver->where('receiver_referrer.referrer_id', Auth::user()->person->referrer->id );
            }
            $receiver = $receiver->select('schedules.*', 'receivers.id as receiver_id',  'parcel_receiver.status as parcel_status', 'parcel_receiver.type as parcel_type')->get();
            

        return response()->json($receiver);
		

		/*$schedule = Schedule::with('parcel_receiver.receiver.person')->where('receiver_referrer_id',$id)->orderBy('schedule_date')->get();
		if($respinseJSON){
			return response()->json($schedule);
		}
		else{
			return $schedule;
		}*/
		
		/*$receiver = Receiver::with(['referrers', 'parcel_received.schedule'])->find($id);
		return response()->json($receiver);*/


	}

	public function schedule_add_update(Request $request){

		$this->validate($request, [
            'schedule_date' => 'required',
            'receiver_referrer_id' => 'required'
        ]);
		
		$schedule =  Schedule::whereDate('schedule_date', $request->schedule_date)->where('receiver_referrer_id', $request->receiver_referrer_id)->where('status', 0);
		if($request->has('id') && $request->id > 0 ){
			$schedule = $schedule->where('id', '!=', $request->id);
		}
		$schedule = $schedule->get()->toArray();
		if(!empty($schedule)){
			return response()->json(['success' => false, 'message' => ' Record already exists please change date']);
		}

		if($request->has('id') && $request->id > 0 ){
			$schedule = Schedule::where('status', 0)->find($request->id);
			if($schedule){
				$schedule->schedule_date =  $request->schedule_date;
				$schedule->save();
				$data = $this->scheduled($request->receiver_referrer_id, false);
				return response()->json(['success' => true, 'message' => 'Schedule has been updated successfully', 'data' => $data]);
			}
			else{
				return response()->json(['success' => false, 'message' => 'No record found']);
			}
		}
		else{
			$schedule = new Schedule;
			$schedule->receiver_referrer_id =  $request->receiver_referrer_id;
			$schedule->schedule_date =  $request->schedule_date;
			$schedule->save();
			$data = $this->scheduled($request->receiver_referrer_id, false);
			return response()->json(['success' => true, 'message' => 'Schedule has been added successfully', 'data' => $data]);

		}
	}

	public function delete($id){
		$schedule = Schedule::where('status', 0)->find($id);
		if($schedule){
			$receiver_referrer_id = $schedule->receiver_referrer_id;
			$schedule->deleted_by = Auth::user()->id;
			$schedule->save();
			$schedule->delete();
			$data = $this->scheduled($receiver_referrer_id, false);
			return response()->json(['success' => true, 'message' => 'Schedule has been deleted successfully', 'data' => $data ]);
		}
		else{
			return response()->json(['success' => false, 'message' => 'No record found']);
		}

	}

	public function assign_parcel_carrier(Request $request){
		$parcel_receiver = ParcelReceiver::find($request->id);
		if($parcel_receiver){
			$parcel_receiver->parcel_carrier = $request->parcel_carrier;
			$parcel_receiver->save();
			return $this->need_delivery($request);
			//return response()->json(['success' => true, 'message' => 'Schedule has been updated successfully']);
		}
		else{
			return response()->json(['success' => false, 'message' => 'No record found']);
		}

	}

	public function export_todo( $data ){
		$columns = array('Name', 'Address line 1', 'Address line 2', 'City', 'Postcode', 'Phone', 'Dietary Requirements', 'adult_17_24', 'adult_25_64', 'adult_65', 'child_0_4', 'child_5_11', 'child_12_16', 'Referral Dates', 'Schedule Date');
		$result = [];		
		foreach ($data as $key => $row) {
			$result[] = [ $row['receiver_referrer']['receiver']['person']['first_name'].' '.$row['receiver_referrer']['receiver']['person']['last_name'], $row['receiver_referrer']['receiver']['person']['line1'], $row['receiver_referrer']['receiver']['person']['line2'], $row['receiver_referrer']['receiver']['person']['city'], $row['receiver_referrer']['receiver']['person']['postcode'], $row['receiver_referrer']['receiver']['person']['phone'], $row['receiver_referrer']['receiver']['diet_items'], $row['receiver_referrer']['receiver']['adult_17_24'], $row['receiver_referrer']['receiver']['adult_25_64'], $row['receiver_referrer']['receiver']['adult_65'], $row['receiver_referrer']['receiver']['child_0_4'], $row['receiver_referrer']['receiver']['child_5_11'], $row['receiver_referrer']['receiver']['child_12_16'], date('d/m/Y', strtotime($row['receiver_referrer']['service_start_time'])).' to '.date('d/m/Y', strtotime($row['receiver_referrer']['service_end_time'])), date('d/m/Y', strtotime($row['schedule_date']))];
		}
		return ['columns' => $columns, 'data' => $result];
	}

	public function export_need_delivery( $data ){
		//echo "<pre>";print_r($data);exit;
		
		$columns = array('Name', 'Address line 1', 'Address line 2', 'City', 'Postcode', 'Collection Type', 'adult_17_24', 'adult_25_64', 'adult_65', 'child_0_4', 'child_5_11', 'child_12_16', 'Box Quantity', 'Schedule Date', 'Status');
		$result = [];
		
		foreach ($data as $key => $row) {
			$status = 'Pending';
			if($status == 1){
				$status = 'Received';
			}
			if($status == 2){
				$status = 'No answer';
			}
			if($status == 3){
				$status = 'Cancel';
			}
			$parcel_receiver = $row['parcel_receiver'];

			$result[] = [ $parcel_receiver['receiver']['person']['first_name'].' '.$parcel_receiver['receiver']['person']['last_name'], $parcel_receiver['receiver']['person']['line1'], $parcel_receiver['receiver']['person']['line2'], $parcel_receiver['receiver']['person']['city'], $parcel_receiver['receiver']['person']['postcode'], ($parcel_receiver['type'] == 'delivery')?'Delivery':'Collection', $parcel_receiver['receiver']['adult_17_24'], $parcel_receiver['receiver']['adult_25_64'], $parcel_receiver['receiver']['adult_65'], $parcel_receiver['receiver']['child_0_4'], $parcel_receiver['receiver']['child_5_11'], $parcel_receiver['receiver']['child_12_16'], $parcel_receiver['bag_qty'],  date('d/m/Y', strtotime($parcel_receiver['created_at'])), $status];
		}
		//echo "<pre>";print_r($result);exit;
		return ['columns' => $columns, 'data' => $result];
	}

}
