<?php

use App\Http\Controllers\PosterController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/analyze-url', [PosterController::class, 'analyzeUrl']);
Route::post('/generate-poster', [PosterController::class, 'generatePoster']);
Route::post('/export-poster', [PosterController::class, 'exportPoster']);
