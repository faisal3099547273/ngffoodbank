<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePersonsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
		
		Schema::create('persons', function (Blueprint $table) {
			$table->unsignedBigInteger('id');
			$table->string('first_name');
			$table->string('last_name');
			$table->string('email');
			$table->string('phone', 20);
			$table->string('line_1');
			$table->string('line_2');
			$table->string('postcode', 10);
			$table->string('city');
			$table->timestamps();
			
			$table->primary('id');
		});
	
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('persons');
    }
}
