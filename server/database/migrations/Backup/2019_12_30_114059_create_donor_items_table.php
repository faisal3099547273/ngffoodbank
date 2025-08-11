<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateDonorItemsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('donor_items', function (Blueprint $table) {
            $table->bigIncrements('id');
			$table->unsignedBigInteger('item_id');
			$table->unsignedBigInteger('donor_id');
			$table->unsignedInteger('stock_quantity');
			$table->date('expiry_date');
            $table->timestamps();
			
			$table->foreign('item_id')
					->references('id')
					->on('items')
					->onDelete('cascade');
					
			$table->foreign('donor_id')
					->references('id')
					->on('donors')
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
        Schema::dropIfExists('donor_items');
    }
}
