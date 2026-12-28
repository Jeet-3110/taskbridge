<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->unique('booking_id');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->unique('booking_id');
        });

        Schema::table('services', function (Blueprint $table) {
            $table->index(['is_active', 'category', 'city']);
        });
    }

    public function down(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropUnique(['booking_id']);
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropUnique(['booking_id']);
        });

        Schema::table('services', function (Blueprint $table) {
            $table->dropIndex(['is_active', 'category', 'city']);
        });
    }
};
