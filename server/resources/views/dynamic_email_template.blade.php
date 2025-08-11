<p>Hi, {{ $data['name'] }}</p>
<p>You have requested your password to be reset. Please use the link below to reset the password.</p>
<p><a href="{{ $data['reset_link'] }}">{{ $data['reset_link'] }}</a></p>
<p>If you have not requested the password reset, please call us on {{ $data['company']['phone'] }} as soon as possible.</p>
<p>Thanks,</p>
<p>{{ $data['company']['company_name'] }} Admin</p>