<?php

namespace App\Providers;

use App\Models\Bus;
use App\Models\Driver;
use App\Models\Route;
use App\Models\Stop;
use App\Models\Student;
use App\Models\Trip;
use App\Policies\BusPolicy;
use App\Policies\DriverPolicy;
use App\Policies\RoutePolicy;
use App\Policies\StopPolicy;
use App\Policies\StudentPolicy;
use App\Policies\TripPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(Bus::class, BusPolicy::class);
        Gate::policy(Driver::class, DriverPolicy::class);
        Gate::policy(Route::class, RoutePolicy::class);
        Gate::policy(Stop::class, StopPolicy::class);
        Gate::policy(Student::class, StudentPolicy::class);
        Gate::policy(Trip::class, TripPolicy::class);

        Gate::define('admin', fn ($user) => $user?->is_admin);
    }
}
