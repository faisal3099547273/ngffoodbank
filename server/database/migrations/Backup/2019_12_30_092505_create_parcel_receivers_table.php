<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateParcelReceiversTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('parcel_receivers', function (Blueprint $table) {
            $table->bigIncrements('id');
			$table->unsignedBigInteger('parcel_id');
			$table->unsignedBigInteger('receiver_id');
			$table->unsignedInteger('parcel_qty');
			$table->enum('type', ['collection', 'delivery']);
			$table->unsignedBigInteger('person_id');
            $table->timestamps();
			
			$table->foreign('parcel_id')
					->references('id')
					->on('parcels')
					->onDelete('cascade');
					
			$table->foreign('receiver_id')
					->references('id')
					->on('receivers')
					->onDelete('cascade');
					
			$table->foreign('person_id')
					->references('id')
					->on('persons')
					->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('parcel_receivers');
    }
}
