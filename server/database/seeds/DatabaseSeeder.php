<?php

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
class DatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run() {
    	$faker = Faker\Factory::create();

    	$category = App\Category::create(
    		[
	            'title' => $faker->name,
	            'slug' => Str::random(6),
	            'parent_id' => 0,
	            
	        ]
    	);


    	$company = App\Company::create(
    		[
	            'company_name' => $faker->name,
	            'email' => $faker->email,
	            'phone' => rand(100, 2000),
	            'address' => Str::random(10),
	            'logo' => Str::random(10).'jpg'
	        ]
    	);

    	$unit = App\Unit::create(
    		[
	            'title' => $faker->name
	            
	        ]
    	);

    	$role = App\UserRole::create(
    		[
    			'company_id' => $company->id,
	            'title' => $faker->name
	            
	        ]
    	);

    	$person = App\Person::create(
    		[
	            'company_id' => $company->id,
	            'first_name' => $faker->name,
	            'last_name' => Str::random(10),
	            'email' => $faker->email,
	            'phone' => rand(100, 2000),
	            'line_1' => $faker->address,
	            'line_2' => $faker->address,
	            'postcode' => Str::random(6),
	            'city' => $faker->address,
	            'type' => 'staff'
	        ]
    	);

   
	    
	    $user = App\User::create([
            'person_id' => $person->id,
            'user_role_id' => $role->id,
            'username' => $faker->email,
            'password' => '$2y$10$QwO6MRggdzp3C0BR63RKo.hb2z5vmU26aZdKGk7Skaa4jxJ/axaOW',
            'status' => 1,
            'api_token' => Str::random(20),
            'remember_token' => Str::random(50)
        ]);

        $item = App\Item::create(
    		[
	            'category_id' => $category->id,
	            'unit_id' => $unit->id,
	            'name' => $faker->name,
	            'slug' => Str::random(6),
	            'description' => $faker->name,
	            'barcode' => rand(100, 2000),
	            'image' => rand(100, 2000).'jpg',
	            'total_stock' => rand(4, 1000)
	        ]
    	);

    	$parcel = App\Parcel::create(
    		[
	            'user_id' => $user->id,
	            'title' => $faker->name,
	            'type' => 'custom',
	            'total_parcels' => rand(100, 2000)
	        ]
    	);

    	$donor = App\Donor::create(
    		[
	            'person_id' => $person->id,
	            'organization' => $faker->name,
	            'entity_type' => 'company',
	            'profession' => 'doctor'
	        ]
    	);

    	$donoritem = App\DonorItem::create(
    		[
	            'item_id' => $item->id,
	            'donor_id' => $donor->id,
	            'stock_quantity' => rand(100, 2000),
	            'expiry_date' => '2020:1:1'
	        ]
    	);

    	$referrer = App\Referrer::create(
    		[
	            'person_id' => $person->id,
	            'organization' => $faker->name,
	            'organization_type' => 'Statutory',
	            'service_time' => '2020:1:1',
	            'referral_reason' => $faker->name
	        ]
    	);

    	$itemparcel = App\ItemParcel::create(
    		[
	            'parcel_id' => $parcel->id,
	            'item_id' => $item->id,
	            'quantity' => rand(100, 2000)
	        ]
    	);


    	$receiver = App\Receiver::create(
    		[
	            'person_id' => $person->id,
	            'adualt_num' => rand(100, 2000),
	            'cooking_facility' => 'Microwave',
	            'delivery_required' => 0,
	            'diatery' => $faker->name
	        ]
    	);


    	$parcelreceiver = App\ParcelReceiver::create(
    		[
	            'person_id' => $person->id,
	            'receiver_id' => $receiver->id,
	            'parcel_id' => $parcel->id,
	            'parcel_qty' => rand(100, 2000),
	            'type' => 'collection'
	        ]
    	);

    	$receiverreferrer = App\ReceiverReferrer::create(
    		[
	            'receiver_id' => $receiver->id,
	            'referrer_id' => $referrer->id
	        ]
    	);







	}
}
