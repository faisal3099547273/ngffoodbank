<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateReceiversTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('receivers', function (Blueprint $table) {
            $table->bigIncrements('id');
			$table->unsignedBigInteger('person_id');
			$table->unsignedBigInteger('referrer_id');
            $table->timestamps();
			
			$table->foreign('person_id')
					->references('id')
					->on('persons')
					->onDelete('cascade');
					
			$table->foreign('referrer_id')
					->references('id')
					->on('referrers')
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
        Schema::dropIfExists('receivers');
    }
}
