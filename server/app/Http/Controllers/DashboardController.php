<?php
namespace App\Http\Controllers;

use Validator;
use App\Donor;
use App\Donation;
use App\Receiver;
use App\Referrer;
use App\Person;
use App\User;
use App\ParcelReceiver;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use DB;

class DashboardController extends Controller
{
    public function __construct(){}
    
	public function index(Request $request){
		$data[] = [];
		$from_date = '';
		$to_date = '';

		$start_date = date("Y-m-1", strtotime("-7 months"));
		$end_date = date("Y-m-t");

		$dateRange = json_decode($request->date_range, true);	
		if( !empty($dateRange) ){
			$from_date = date("Y-m-d", strtotime($dateRange[0]));
			$to_date =  date("Y-m-d", strtotime($dateRange[1]));
			$start_date = date("Y-m-1", strtotime($from_date));
			$end_date = date("Y-m-d", strtotime($to_date));
		}

		// donors
		$donor = Donor::query();
		if($from_date != ''){
			$donor = $donor->whereDate('created_at', '>=',$from_date);
		}
		if($to_date != ''){
			$donor = $donor->whereDate('created_at', '<=',$to_date);
		}
		$donor = $donor->count();

		$data['total_donors'] = $donor;

		// donation incoming
		$donation = Donation::query();
		if($from_date != ''){
			$donation = $donation->whereDate('donated_at', '>=',$from_date);
		}
		if($to_date != ''){
			$donation = $donation->whereDate('donated_at', '<=',$to_date);
		}
		$donation = $donation->count();
		$data['total_donations'] = $donation;

		// donation outgoing
		$donation_outgoing = ParcelReceiver::query();
		if($from_date != ''){
			$donation_outgoing = $donation_outgoing->whereDate('created_at', '>=',$from_date);
		}
		if($to_date != ''){
			$donation_outgoing = $donation_outgoing->whereDate('created_at', '<=',$to_date);
		}
		$donation_outgoing = $donation_outgoing->count();
		$data['total_donation_outgoing'] = $donation_outgoing;

		// receiver
		$receiver = Receiver::query();
		if($from_date != ''){
			$receiver = $receiver->whereDate('created_at', '>=',$from_date);
		}
		if($to_date != ''){
			$receiver = $receiver->whereDate('created_at', '<=',$to_date);
		}
		$receiver = $receiver->count();
		$data['total_receivers'] = $receiver;

		// referrer
		$referrals = Referrer::query();
		if($from_date != ''){
			$referrals = $referrals->whereDate('created_at', '>=',$from_date);
		}
		if($to_date != ''){
			$referrals = $referrals->whereDate('created_at', '<=',$to_date);
		}
		$referrals = $referrals->count();
		$data['total_referrals'] = $referrals;
		
		//volunteer
		$volunteer = Person::where('type', 'volunteer');
		if($from_date != ''){
			$volunteer = $volunteer->whereDate('created_at', '>=',$from_date);
		}
		if($to_date != ''){
			$volunteer = $volunteer->whereDate('created_at', '<=',$to_date);
		}
		$volunteer = $volunteer->count();
		$data['total_volunteers'] = $volunteer;

		$employee = Person::where('type', 'employee');
		if($from_date != ''){
			$employee = $employee->whereDate('created_at', '>=',$from_date);
		}
		if($to_date != ''){
			$employee = $employee->whereDate('created_at', '<=',$to_date);
		}
		$employee = $employee->count();
		$data['total_employees'] = $employee;

		$user = User::where('user_role_id', '!=', 1)->has('person');
		if($from_date != ''){
			$user = $user->whereDate('created_at', '>=',$from_date);
		}
		if($to_date != ''){
			$user = $user->whereDate('created_at', '<=',$to_date);
		}
		$user = $user->count();
		// $data['total_users'] = $user;
		$data['total_users'] = $data['total_referrals'] + $data['total_employees'];



		$parcelreceiver = ParcelReceiver::selectRaw("year(created_at) year, DATE_FORMAT(created_at, '%b') month, count(*) data")
                ->groupBy('year', 'month')
                ->orderBy('year', 'desc')
                ->whereDate('created_at', '>=', $start_date)
                ->whereDate('created_at', '<=', $end_date)
                ->get();
		$data['donated_parcel'] = $data['donation_received'] = [];
		
		$strat_from = $start_date;
		$end_to = $end_date;
		while( strtotime($strat_from) < strtotime($end_to) ){
			$time = date('Y-M', strtotime($strat_from));
			$data['donation_received'][$time] = $data['donated_parcel'][$time] = [
				'year' => date('Y', strtotime($strat_from)),
				'month' => date('M', strtotime($strat_from)),
				'data' => 0,
			];
			$strat_from = date ("Y-m-d", strtotime("+1 month", strtotime($strat_from)));
		}
		
		foreach ( $parcelreceiver as $row ){
			$data['donated_parcel'][$row['year'].'-'.$row['month']] = $row;
		}
		$data['donated_parcel'] = array_values($data['donated_parcel']);
		
		
		$donation = Donation::selectRaw("year(donated_at) year, DATE_FORMAT(donated_at, '%b') month, count(*) data")
                ->groupBy('year', 'month')
                ->orderBy('year', 'desc')
                ->where('donated_at', '>=', $start_date)
                ->where('donated_at', '<=', $end_date)
                ->get();
		
		foreach ( $donation as $row ){
			$data['donation_received'][$row['year'].'-'.$row['month']] = $row;
		}
		$data['donation_received'] = array_values($data['donation_received']);
		
        return response()->json($data);

	}
}
