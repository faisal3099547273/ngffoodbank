<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Carbon\Carbon;
use App\Receiver;
use App\Person;
use App\ReceiverReferrer;
use Illuminate\Support\Facades\Mail;
use App\Mail\RefferalApprovalMail;
use Illuminate\Support\Facades\DB;

class DeactivatePreviousReceivers extends Command
{
    protected $signature = 'deactivate:previous-receivers';
    protected $description = 'Deactivate receivers from the previous day';

    public function __construct()
    {
        parent::__construct();
    }
    // public function handle()
    // {
    //     $today = Carbon::today()->toDateString();
        
    //     $receivers = Receiver::whereDate('created_at', '<', $today)->get();
    //     foreach ($receivers as $receiver) {
            
    //         $person = Person::find($receiver->person_id);
    //         if ($person) {
    //             $person->status = 0;
    //             $person->save();
    //         }
    //     }
    
    //     $this->info('Previous day\'s receivers have been deactivated.');
    // }
        
    public function handle()
    {
        $today = Carbon::today()->toDateString();
        $previousDayReceivers = ReceiverReferrer::whereDate('receiver_referrer.service_end_time', '<', $today)
            ->join('receivers', 'receivers.id', '=', 'receiver_referrer.receiver_id')
            ->where('receiver_referrer.status', 1)
            ->select('receivers.*')
            ->get();
            // dd(DB::getQueryLog());
        // dd($previousDayReceivers);
        foreach ($previousDayReceivers as $receiverReferrer) {
            $person = Person::find($receiverReferrer->person_id);
            // dd($person);
            if ($person) {
                $person->status = 2;
                $person->save();
            }
        }
        $data =  [ 'first_name' => ucfirst("hello"), 'last_name' => ucfirst("no"), 'company' => ucfirst("kjk"), 'phone' => "ljksad" ];

        // Mail::to("Ahtisham-ul-Haq@intelicle.com")->send(new RefferalApprovalMail($data));


        $this->info('Previous day\'s receivers have been deactivated.');
    }






    
}
