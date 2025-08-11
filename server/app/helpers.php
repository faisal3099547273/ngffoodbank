<?php
if (!function_exists('encryption')){
	function encryption($string) {
		if( $string == '' ) return '';
		$output = false;
		$encrypt_method = "AES-256-CBC";
		$secret_key = 's1a6j1j5a0d9r1i61zw45mn';
		$secret_iv  = 's6a101j1a2d0r1i3z7wa9mn';

		$key = hash('sha256', $secret_key);
		$iv = substr(hash('sha256', $secret_iv), 0, 16);

		$output = openssl_encrypt($string, $encrypt_method, $key, 0, $iv);
		$output = base64_encode($output);

		return $output;
	}
}	

if (!function_exists('decryption')){
	function decryption($string) {
		if( $string == '' ) return '';
		$output = false;
		$encrypt_method = "AES-256-CBC";
		$secret_key = 's1a6j1j5a0d9r1i61zw45mn';
		$secret_iv  = 's6a101j1a2d0r1i3z7wa9mn';

		$key = hash('sha256', $secret_key);
		$iv = substr(hash('sha256', $secret_iv), 0, 16);		    		    
		$output = openssl_decrypt(base64_decode($string), $encrypt_method, $key, 0, $iv);
		return $output;
	}
}