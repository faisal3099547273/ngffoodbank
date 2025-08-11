<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Carbon\Carbon;

use App\User;
use Illuminate\Support\Str;

class DeactivatePreviousReceivers extends Command
{
    protected $signature = 'anonymize:user-data';
    protected $description = 'Anonymize user data: first name, last name, email, and address.';
    

    public function __construct()
    {
        parent::__construct();
    }
  
    public function handle()
    {
        $users = User::all();
    
        foreach ($users as $user) {
            $user->update([
                'first_name' => Str::random(10), 
                'last_name' => Str::random(10), 
                'email' => 'anon_' . Str::random(10) . '@example.com', 
                'address' => Str::random(20), 
            ]);
        }
    
        $this->info('User data anonymized successfully.');
    }





    
}
