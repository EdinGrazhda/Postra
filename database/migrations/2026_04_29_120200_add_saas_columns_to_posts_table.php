<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // All columns are already present from the create_posts_table migration.
        // This migration is kept as a no-op for migration history integrity.
    }

    public function down(): void
    {
        //
    }
};
