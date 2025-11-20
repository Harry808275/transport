<?php

use App\Http\Controllers\API\Admin\BusController;
use App\Http\Controllers\API\Admin\AlertController;
use App\Http\Controllers\API\Admin\DriverController as AdminDriverController;
use App\Http\Controllers\API\Admin\RouteController as AdminRouteController;
use App\Http\Controllers\API\Admin\StopController;
use App\Http\Controllers\API\Admin\StudentController;
use App\Http\Controllers\API\Admin\TripController;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\DriverController;
use App\Http\Controllers\API\ParentController;
use Illuminate\Support\Facades\Route;

// Health check endpoint
Route::get('/health', function () {
    return response()->json(['status' => 'ok', 'message' => 'Backend is running']);
});

Route::post('/admin/login', [AuthController::class, 'adminLogin']);
Route::post('/parent/login', [AuthController::class, 'parentLogin']);
Route::post('/driver/login', [DriverController::class, 'login']);

Route::middleware(['auth:sanctum'])->group(function () {
    Route::prefix('driver')->middleware('abilities:driver')->group(function () {
        Route::post('start-trip', [DriverController::class, 'startTrip']);
        Route::post('update-location', [DriverController::class, 'updateLocation']);
        Route::post('end-trip', [DriverController::class, 'endTrip']);
        Route::post('sos', [DriverController::class, 'sos']);
    });

    Route::prefix('parent')->middleware('abilities:parent')->group(function () {
        Route::get('dashboard', [ParentController::class, 'dashboard']);
        Route::get('bus-location/{bus}', [ParentController::class, 'busLocation']);
        Route::get('route/{student}', [ParentController::class, 'route']);
        Route::get('notifications', [ParentController::class, 'notifications']);
        Route::get('attendance', [ParentController::class, 'attendance']);
        Route::get('driver/{student}', [ParentController::class, 'driverDetails']);
    });

    Route::middleware(['can:admin', 'abilities:admin'])->prefix('admin')->group(function () {
        Route::get('buses/live', [BusController::class, 'live']);
        Route::get('alerts', [AlertController::class, 'index']);
        Route::post('alerts/{alert}/resolve', [AlertController::class, 'resolve']);
        Route::post('buses/{bus}/test-location', [BusController::class, 'testUpdateLocation']);
        Route::apiResource('buses', BusController::class);
        Route::apiResource('drivers', AdminDriverController::class);
        Route::apiResource('routes', AdminRouteController::class);
        Route::apiResource('stops', StopController::class);
        Route::apiResource('students', StudentController::class);
        Route::apiResource('trips', TripController::class);
    });
});
