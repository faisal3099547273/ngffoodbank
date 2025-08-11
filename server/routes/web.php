<?php

/*
|--------------------------------------------------------------------------
| Application Routes
|--------------------------------------------------------------------------
|
| Here is where you can register all of the routes for an application.
| It is a breeze. Simply tell Lumen the URIs it should respond to
| and give it the Closure to call when that URI is requested.
|
*/

$router->get('/', function () use ($router) {
	return $router->app->version();
});

$router->group(['prefix' => 'api/v1'], function () use ($router) {
	$router->post('forgot-password', 'ForgotPasswordController@index');
	$router->post('validate-reset-token', 'ResetPasswordController@check_token_expiry');
	$router->post('reset-password', 'ResetPasswordController@index');
	$router->get('company/settings', 'CompanyController@companysettings');
	$router->post('auth/login', 'AuthController@login');
	$router->post('auth/register', 'AuthController@register');
	$router->get('referral-reminder', 'ReceiverController@referral_reminder');

	$router->get('receiver/get/id', 'ReceiverController@getID');
	$router->get('receiver/id', 'ReceiverController@ID');
	//Check In Proccess
	$router->group(['prefix' => 'receiver-check-in', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'CheckinController@index');
		$router->get('{id}', 'CheckinController@checkDetail');
		$router->post('/check', 'CheckinController@CheckIn');
		$router->post('/check-paymentdetails', 'CheckinController@CheckInPaymenDetails');
		$router->get('/stepup/{id}/{date}', 'CheckinController@stepUp');
		$router->get('/stepdown/{id}/{date}', 'CheckinController@stepDown');
		$router->get('/status/{id}/{status}', 'CheckinController@checkInStatus');
		$router->get('/top/{id}/{date}', 'CheckinController@checkinTop');
		$router->get('/bottom/{id}/{date}', 'CheckinController@checkinBottom');
		$router->delete('delete/{id}', 'CheckinController@deleteCheckin');
		$router->get('/count/{date}', 'CheckinController@checkInCount');
		$router->get('/detail/{id}', 'CheckinController@receiverDetail');

		// /delete

		// $router->get('id', 'ReceiverController@ID');
		// $router->get('get/id', 'ReceiverController@getID');
		// $router->get('edit/{id}', 'ReceiverController@edit');
		// $router->get('wards', 'ReceiverController@ward_options');
		// $router->get('locations', 'ReceiverController@loctions_options');
		// $router->get('locations_new', 'ReceiverController@loctions_schedule');
		// $router->post('add', 'ReceiverController@store');
		// $router->post('update/status/{id}', 'ReceiverController@update_receiver_status');
		// $router->post('update/{id}', 'ReceiverController@update');
		// $router->delete('delete/{id}', 'ReceiverController@delete');
		// $router->get('options', 'ReceiverController@receivers');
		// $router->post('add-referrer', 'ReceiverController@add_referrer_receiver');
		// $router->post('export-csv', 'ReceiverController@index');
		// $router->post('referral-status/{receiver_id}/{referrer_id}/{id}', 'ReceiverController@referral_status');
		// $router->delete('delete-referral/{id}', 'ReceiverController@delete_referral');
		// $router->get('scheduled/{id}', 'ReceiverController@scheduled');
		// $router->get('referral-reminder', 'ReceiverController@referral_reminder');
		// $router->post('list-scheduled', 'ReceiverController@list_scheduled_receiver');
	});


	//case management

	$router->group(['prefix' => 'case-management', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'CasemanagementController@index');
		$router->get('edit/{id}', 'CasemanagementController@viewReceiver');
		$router->delete('delete/{id}', 'CasemanagementController@delete');
		$router->get('receiver/{review}', 'CasemanagementController@receiverReview');
		$router->get('case/{id}', 'CasemanagementController@receiverReviewCase');
	});

	$router->group(['prefix' => 'case-management-action', 'middleware' => 'auth'], function () use ($router) {
		$router->post('data/{id}', 'CasemanagementController@action');
		$router->post('add', 'CasemanagementController@addAction');
		$router->get('name/{id}', 'CasemanagementController@reciverID');
		$router->get('view/{id}', 'CasemanagementController@caseView');
		$router->get('edit/{id}', 'CasemanagementController@caseEdit');
		$router->post('update', 'CasemanagementController@caseUpdate');
	});

	$router->group(['prefix' => 'user', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'UserController@index');
		$router->post('add', 'UserController@store');
		$router->get('edit/{id}', 'UserController@edit');
		$router->post('update/{id}', 'UserController@update');
		$router->delete('delete/{id}', 'UserController@delete');
		$router->post('search', 'UserController@search');
		$router->post('export-csv', 'UserController@index');
		$router->post('change-password', 'UserController@change_password');
		$router->get('options', 'UserController@user_options');
	});

	$router->group(['prefix' => 'donor', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'DonorController@index');
		$router->get('options', 'DonorController@donors');
		$router->get('edit/{id}', 'DonorController@edit');
		$router->post('add', 'DonorController@store');
		$router->post('update/{id}', 'DonorController@update');
		$router->post('search', 'DonorController@search');
		$router->post('export-csv', 'DonorController@index');
		$router->delete('delete/{id}', 'DonorController@delete');
	});

	$router->group(['prefix' => 'parcel', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'ParcelController@index');
		$router->get('edit/{id}', 'ParcelController@edit');
		$router->post('add', 'ParcelController@store');
		$router->post('update/{id}', 'ParcelController@update');
		$router->post('search', 'ParcelController@search');
		$router->delete('delete/{id}', 'ParcelController@delete');
		$router->get('options', 'ParcelController@parcel_options');
		$router->get('get-stock-quantity/{id}', 'ParcelController@get_stock_quantity');
	});

	$router->group(['prefix' => 'referrer', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'ReferrerController@index');
		$router->get('edit/{id}', 'ReferrerController@edit');
		$router->get('dashboard/statistics', 'ReferrerController@dashboard_statistics');
		$router->post('add', 'ReferrerController@store');
		$router->post('update/status/{id}', 'ReferrerController@update_referrer_status');
		$router->post('update/{id}', 'ReferrerController@update');
		$router->delete('delete/{id}', 'ReferrerController@delete');
		$router->get('options', 'ReferrerController@referrer_options');
	});

	$router->group(['prefix' => 'item', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'ItemController@index');
		$router->get('options', 'ItemController@items');
		$router->get('edit/{id}', 'ItemController@edit');
		$router->get('barcode/{barcode}', 'ItemController@items_by_barcode');
		$router->get('barcodeNew/{barcode}', 'ItemController@items_by_barcodeNew');
		$router->get('id/{id}', 'ItemController@items_by_id');
		$router->get('slug/{slug}', 'ItemController@items_by_slug');
		$router->post('add', 'ItemController@store');
		$router->post('update/{id}', 'ItemController@update');
		$router->delete('delete/{id}', 'ItemController@delete');
		$router->post('export-csv', 'ItemController@index');
		$router->get('products/{category_id}', 'ItemController@items_by_categoryid');
	});

	$router->group(['prefix' => 'location', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'LocationController@index');
		$router->post('add', 'LocationController@store');
		$router->get('options', 'ItemController@items');
		$router->get('edit/{id}', 'LocationController@edit');
		$router->get('barcode/{barcode}', 'ItemController@items_by_barcode');
		$router->get('id/{id}', 'ItemController@items_by_id');
		$router->get('slug/{slug}', 'ItemController@items_by_slug');
		$router->post('update/{id}', 'LocationController@update');
		$router->delete('delete/{id}', 'LocationController@delete');
		$router->post('export-csv', 'ItemController@index');
	});
	$router->group(['prefix' => 'donation', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'DonationController@index');
		$router->get('edit/{id}', 'DonationController@edit');
		$router->post('add', 'DonationController@store');
		$router->post('update/{id}', 'DonationController@update');
		$router->delete('delete/{id}', 'DonationController@delete');
		$router->post('donate-item', 'DonationController@create_or_update');
		$router->get('print/{id}', 'DonationController@print_invoice');
		$router->post('export-csv', 'DonationController@index');
	});

	$router->group(['prefix' => 'stock', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'StockController@index');
		$router->get('edit/{id}', 'StockController@edit');
		$router->post('add', 'StockController@store');
		$router->post('update/{id}', 'StockController@update');
		$router->delete('delete/{id}/{delete_stock}', 'StockController@delete');
		$router->post('donate-item', 'StockController@create_or_update');
		$router->get('print/{id}', 'StockController@print_invoice');
		$router->post('export-csv', 'StockController@index');
		$router->post('single-item', 'StockController@single_item');
		$router->get('sources', 'StockController@sources');
	});

	$router->group(['prefix' => 'donation-parcel', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'DonationParcelController@index');
		$router->post('report', 'DonationParcelController@report');
		$router->get('edit/{id}', 'DonationParcelController@edit');
		$router->post('add', 'DonationParcelController@store');
		$router->post('update/{id}', 'DonationParcelController@update');
		$router->post('search', 'DonationParcelController@search');
		$router->delete('delete/{id}/{restore_stock}', 'DonationParcelController@delete');
		$router->post('donate-item', 'DonationParcelController@create_or_update');
		$router->get('print/{id}', 'DonationParcelController@print_invoice');
		$router->post('export-csv', 'DonationParcelController@index');
		$router->post('status/{id}/{status}', 'DonationParcelController@parcel_status');
		$router->post('checkitem/{id}', 'DonationParcelController@checkItem');

	});

	$router->group(['prefix' => 'receiver', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'ReceiverController@index');
		$router->get('company/info', 'ReceiverController@companyInfor');
		$router->get('edit/{id}', 'ReceiverController@edit');
		$router->get('wards', 'ReceiverController@ward_options');
		$router->get('locations', 'ReceiverController@loctions_options');
		$router->get('locations_new', 'ReceiverController@loctions_schedule');
		$router->post('add', 'ReceiverController@store');
		$router->post('update/status/{id}', 'ReceiverController@update_receiver_status');
		$router->post('update/{id}', 'ReceiverController@update');
		$router->delete('delete/{id}', 'ReceiverController@delete');
		$router->get('options', 'ReceiverController@receivers');
		$router->post('add-referrer', 'ReceiverController@add_referrer_receiver');
		$router->post('export-csv', 'ReceiverController@index');
		$router->post('referral-status/{receiver_id}/{referrer_id}/{id}', 'ReceiverController@referral_status');
		$router->delete('delete-referral/{id}', 'ReceiverController@delete_referral');
		$router->get('scheduled/{id}', 'ReceiverController@scheduled');
		$router->get('referral-reminder', 'ReceiverController@referral_reminder');
		$router->post('list-scheduled', 'ReceiverController@list_scheduled_receiver');
	});

	$router->group(['prefix' => 'delivery-schedule', 'middleware' => 'auth'], function () use ($router) {
		$router->post('need-schedule', 'ScheduleController@need_schedule');
		$router->get('need-schedule-receiver/{id}', 'ScheduleController@need_schedule_receiver');
		$router->get('need-schedule-user/{id}', 'ScheduleController@need_schedule_user');
		$router->post('delivered', 'ScheduleController@delivered');
		// $router->get('rollover', 'ScheduleController@rollover');
		$router->post('rollover', 'ScheduleController@rollover');
		$router->get('rollover/todo/{id}', 'ScheduleController@rollover_todo');
		$router->get('rollover/need-delivery/{id}', 'ScheduleController@rollover_need_delivery'); //do
		$router->get('scheduled/{id}', 'ScheduleController@scheduled');
		$router->post('todo', 'ScheduleController@todo');
		$router->post('need-delivery', 'ScheduleController@need_delivery');
		$router->post('schedule/add', 'ScheduleController@schedule_add_update');
		$router->delete('schedule/delete/{id}', 'ScheduleController@delete');
		$router->post('schedule/{id}', 'ScheduleController@schedule');
		$router->post('assign-parcel-carrier', 'ScheduleController@assign_parcel_carrier');
		$router->get('deliveries-count', 'ScheduleController@week_deliveries_count');
	});

	$router->group(['prefix' => 'staff', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'PersonController@index');
		$router->get('list/user/account/{type}', 'PersonController@list_staff_member');
		$router->post('add', 'PersonController@store');
		$router->get('edit/{id}', 'PersonController@edit');
		$router->post('update/{id}', 'PersonController@update');
		$router->delete('delete/{id}', 'PersonController@delete');
	});

	$router->group(['prefix' => 'unit', 'middleware' => 'auth'], function () use ($router) {
		$router->get('', 'UnitController@index');
		$router->get('edit/{id}', 'UnitController@edit');
		$router->post('add', 'UnitController@store');
		$router->post('update/{id}', 'UnitController@update');
		$router->post('search', 'UnitController@search');
		$router->delete('delete/{id}', 'UnitController@delete');
	});

	$router->group(['prefix' => 'company', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'CompanyController@index');
		$router->get('edit/{id}', 'CompanyController@edit');
		$router->post('add', 'CompanyController@store');
		$router->post('update/{id}', 'CompanyController@update');
		$router->delete('delete/{id}', 'CompanyController@delete');
	});

	$router->group(['prefix' => 'referrer', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'ReferrerController@index');
		$router->get('edit/{id}', 'ReferrerController@edit');
		$router->post('add', 'ReferrerController@store');
		$router->post('update/{id}', 'ReferrerController@update');
		$router->post('search', 'ReferrerController@search');
		$router->delete('delete/{id}', 'ReferrerController@delete');
		$router->post('export-csv', 'ReferrerController@index');
	});

	$router->group(['prefix' => 'role', 'middleware' => 'auth'], function () use ($router) {
		$router->get('', 'UserRoleController@index');
		$router->post('add', 'UserRoleController@store');
		$router->get('edit/{id}', 'UserRoleController@edit');
		$router->post('update/{id}', 'UserRoleController@update');
		$router->delete('delete/{id}', 'UserRoleController@delete');
		$router->post('capabilities/{id}', 'UserRoleController@capabilities');
	});

	$router->group(['prefix' => 'category', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'CategoryController@index');
		$router->get('optionsall/{id}', 'CategoryController@getAllCategories');
		$router->get('options', 'CategoryController@getCategories');
		$router->get('options/{id}', 'CategoryController@getCategories');
		$router->get('edit/{id}', 'CategoryController@edit');
		$router->post('add', 'CategoryController@store');
		$router->post('update/{id}', 'CategoryController@update');
		$router->post('search', 'CategoryController@search');
		$router->delete('delete/{id}', 'CategoryController@delete');
	});

	$router->group(['prefix' => 'setting', 'middleware' => 'auth'], function () use ($router) {
		$router->get('', 'SettingController@index');
		$router->get('locations', 'SettingController@loctions_options');
		$router->post('update', 'SettingController@update');
	});

	$router->group(['prefix' => 'dashboard', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'DashboardController@index');
		$router->get('test', 'DashboardController@test');
	});

	$router->group(['prefix' => 'wards', 'middleware' => 'auth'], function () use ($router) {
		$router->post('', 'WardController@index');
		$router->post('store', 'WardController@store');
		$router->get('edit/{id}', 'WardController@edit');
		$router->post('update/{id}', 'WardController@update');
		$router->delete('delete/{id}', 'WardController@delete');
	});

	$router->group(['prefix' => 'notification'], function () use ($router) {
		$router->post('', 'NotificationController@index');
		$router->post('latest', 'NotificationController@latest_notification');
		$router->post('update-status/{id}', 'NotificationController@update_notification_status');
		   $router->delete('delete/{id}', 'NotificationController@destroy');
        $router->post('bulk-delete', 'NotificationController@bulkDelete');
	});
});
