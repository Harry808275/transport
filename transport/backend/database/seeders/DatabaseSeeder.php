<?php

namespace Database\Seeders;

use App\Models\Bus;
use App\Models\Driver;
use App\Models\ParentProfile;
use App\Models\Route;
use App\Models\Stop;
use App\Models\Student;
use App\Models\Trip;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@transport.test'],
            [
                'name' => 'System Admin',
                'password' => 'password', // Laravel will auto-hash due to 'hashed' cast
                'is_admin' => true,
            ]
        );

        $driver = Driver::updateOrCreate(
            ['phone' => '0300000000'],
            [
                'name' => 'Primary Driver',
                'license_no' => 'LIC-12345',
                'password_hash' => Hash::make('password'),
            ]
        );

        $parent = ParentProfile::updateOrCreate(
            ['email' => 'parent@transport.test'],
            [
                'name' => 'Parent User',
                'phone' => '0311111111',
                'password_hash' => Hash::make('password'),
            ]
        );

        $bus = Bus::updateOrCreate(
            ['bus_number' => 'BUS-01'],
            [
                'plate_no' => 'ABC-123',
                'capacity' => 40,
                'driver_id' => $driver->id,
                'status' => 'idle',
            ]
        );

        $route = Route::updateOrCreate(
            ['name' => 'Morning Route'],
            [
                'bus_id' => $bus->id,
            ]
        );

        $stops = collect([
            ['name' => 'School', 'latitude' => 33.6844, 'longitude' => 73.0479],
            ['name' => 'Stop 1', 'latitude' => 33.7000, 'longitude' => 73.0500],
            ['name' => 'Stop 2', 'latitude' => 33.7100, 'longitude' => 73.0550],
        ])->map(function ($stop, $index) use ($route) {
            return Stop::updateOrCreate(
                ['route_id' => $route->id, 'order' => $index],
                array_merge($stop, ['route_id' => $route->id, 'order' => $index])
            );
        });

        $studentStop = $stops->last();

        $student = Student::updateOrCreate(
            ['name' => 'Ali Student'],
            [
                'class' => 'Grade 5',
                'parent_id' => $parent->id,
                'stop_id' => $studentStop->id,
            ]
        );

        Trip::updateOrCreate(
            [
                'bus_id' => $bus->id,
                'route_id' => $route->id,
                'status' => 'scheduled',
            ],
            [
                'started_at' => now(),
            ]
        );
    }
}
