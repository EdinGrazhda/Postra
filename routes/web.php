<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

// Landing page — no auth required
Route::inertia('/', 'welcome')->name('home');

// Generator page — no auth required so anyone can try it
Route::inertia('/generator', 'generator')->name('generator');

// Auth-protected routes
Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';

