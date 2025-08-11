<p>Dear {{ $data['company'] }} admin,<p>
<p>{{ $data['referrer_first_name'] }} {{ $data['referrer_last_name'] }} from {{ $data['referrer_org'] }} has sent a new referral for {{ $data['receiver_first_name'] }} {{ $data['receiver_last_name'] }}. Please review and approve the referral.</p>
<p>Yours sincerely,</p>
<p>{{ $data['company'] }} Manager</p>