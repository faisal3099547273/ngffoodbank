<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateUsersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('users', function (Blueprint $table) {
            $table->unsignedBigInteger('id');
            $table->unsignedBigInteger('person_id');
            $table->unsignedBigInteger('user_role_id');
            $table->string('username');
            $table->string('password');
            $table->boolean('status')->default(false);
			$table->string('api_token', 60)->unique();
			$table->rememberToken();
            $table->timestamps();
			
			$table->primary('id');
			
			$table->foreign('person_id')
					->references('id')
					->on('persons')
					->onDelete('cascade');
					
			$table->foreign('user_role_id')
					->references('id')
					->on('user_roles')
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
        Schema::dropIfExists('users');
    }
}
