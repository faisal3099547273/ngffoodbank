<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateParcelItemsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('parcel_items', function (Blueprint $table) {
            $table->bigIncrements('id');
			$table->unsignedBigInteger('parcel_id');
			$table->unsignedBigInteger('item_id');
			$table->unsignedInteger('quantity');
            $table->timestamps();
			
			$table->foreign('parcel_id')
					->references('id')
					->on('parcels')
					->onDelete('cascade');
					
			$table->foreign('item_id')
					->references('id')
					->on('items')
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
        Schema::dropIfExists('parcel_items');
    }
}
