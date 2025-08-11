<p>Dear {{ $data['first_name'] }} {{ $data['last_name'] }},</p>

<p>Your referrer account with {{ $data['company'] }} is now active. You can log in using your email address and password that you had used during registration.</p>

<p>If you are not able to log in, then please contact {{ $data['company'] }} on {{ $data['phone'] }}.</p>

<p>Yours sincerely,</p>

<p>{{ $data['company'] }} admin</p>