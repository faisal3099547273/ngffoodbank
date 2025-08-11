<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;
use App\Company;
class ReceiverByReferrerAdminMail extends Mailable
{
    use Queueable, SerializesModels;
    public $data;
    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($data)
    {
        $this->data = $data;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        $company = Company::first();
        $subject = $company->company_name.' - New Referral Received';
        return $this->from(env('MAIL_FROM_ADDRESS'))->subject($subject)->view('receiverbyreferreradmin_email_template')->with('data', $this->data);
    }
}

?>