<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateItemsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('items', function (Blueprint $table) {
            $table->bigIncrements('id');
			$table->unsignedBigInteger('category_id');
			$table->string('name', 255);
			$table->string('slug', 255);
			$table->mediumText('description');
			$table->string('image', 255);
			$table->unsignedInteger('unit_id');
			$table->float('total_stock', 10, 2);
            $table->timestamps();
			
			$table->foreign('category_id')
					->references('id')
					->on('categories')
					->onDelete('cascade');
					
			$table->foreign('unit_id')
					->references('id')
					->on('units')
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
        Schema::dropIfExists('items');
    }
}
