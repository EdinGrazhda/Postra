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
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('brand_name')->nullable();
            $table->string('prompt', 1000)->nullable();
            $table->string('url', 500)->nullable();
            $table->string('platform')->default('instagram');
            $table->string('size')->default('post');
            $table->string('tone')->default('premium');
            $table->string('template')->default('dark');
            $table->json('colors')->nullable();
            $table->json('poster_data');
            $table->string('image')->nullable();
            $table->enum('status', ['very good', 'good', 'average', 'bad'])->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
