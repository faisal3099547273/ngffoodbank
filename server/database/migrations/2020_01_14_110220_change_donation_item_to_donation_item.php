<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class ChangeDonationItemToDonationItem extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('donation_item', function (Blueprint $table) {
            //
            //$table->dropForeign('donation_item_donor_id_foreign');
            $table->unsignedBigInteger('donation_id')->after('item_id');
            $table->foreign('donation_id')->references('id')->on('donations')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('donation_item', function (Blueprint $table) {
            //
        });
    }
}
