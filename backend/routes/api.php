<?php

use App\Http\Controllers\Api\AIController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\ServiceController;
use Illuminate\Support\Facades\Route;

// Health check
Route::get('/health', fn () => response()->json([
    'status' => 'OK',
    'message' => 'TaskBridge API is running',
]));

// Auth routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
    });
});

// Service routes
Route::prefix('services')->group(function () {
    Route::get('/', [ServiceController::class, 'index']);
    Route::get('/category-counts', [ServiceController::class, 'categoryCounts']);
    Route::get('/provider/{providerId}', [ServiceController::class, 'providerServices']);

    Route::middleware(['auth:sanctum', 'role:provider'])->group(function () {
        Route::get('/my/list', [ServiceController::class, 'myServices']);
        Route::post('/', [ServiceController::class, 'store']);
        Route::put('/{id}', [ServiceController::class, 'update']);
        Route::delete('/{id}', [ServiceController::class, 'destroy']);
    });

    Route::get('/{id}', [ServiceController::class, 'show']);
});

// Booking routes
Route::prefix('bookings')->middleware('auth:sanctum')->group(function () {
    Route::post('/', [BookingController::class, 'store']);
    Route::get('/my-bookings', [BookingController::class, 'myBookings']);
    Route::get('/provider-bookings', [BookingController::class, 'providerBookings']);
    Route::put('/{id}', [BookingController::class, 'updateDetails']);
    Route::get('/{id}', [BookingController::class, 'show']);
    Route::put('/{id}/status', [BookingController::class, 'updateStatus']);
});

// Review routes
Route::prefix('reviews')->group(function () {
    Route::get('/provider/{providerId}', [ReviewController::class, 'providerReviews']);
    Route::get('/service/{serviceId}', [ReviewController::class, 'serviceReviews']);

    Route::post('/', [ReviewController::class, 'store'])->middleware('auth:sanctum');
});

// Payment routes
Route::prefix('payments')->middleware('auth:sanctum')->group(function () {
    Route::post('/create', [PaymentController::class, 'store']);
    Route::get('/history', [PaymentController::class, 'history']);
    Route::get('/earnings', [PaymentController::class, 'earnings'])->middleware('role:provider');
});

// Dashboard routes
Route::prefix('dashboard')->group(function () {
    Route::get('/platform-stats', [DashboardController::class, 'platformStats']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/user-stats', [DashboardController::class, 'userStats']);
        Route::get('/provider-stats', [DashboardController::class, 'providerStats'])->middleware('role:provider');
    });
});

// AI Assistant routes
Route::prefix('ai')->group(function () {
    Route::post('/chat', [AIController::class, 'chat'])
        ->middleware(['auth:sanctum', 'throttle:20,1']); 
});
