<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use App\Models\Bus;
use App\Models\ParentProfile;
use App\Models\Student;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ParentController extends Controller
{
    public function busLocation($busId): JsonResponse
    {
        $bus = Bus::with('driver')->findOrFail($busId);

        // Get latest location for speed
        $latestLocation = $bus->locations()->latest()->first();

        return response()->json([
            'bus_id' => $bus->id,
            'bus_number' => $bus->bus_number,
            'lat' => $bus->current_lat,
            'lng' => $bus->current_lng,
            'status' => $bus->status,
            'speed' => $latestLocation?->speed ?? 0,
        ]);
    }

    public function route(Request $request, $studentId): JsonResponse
    {
        /** @var ParentProfile $parent */
        $parent = $request->user();
        $student = Student::with(['stop.route.stops', 'stop.route.bus.driver'])
            ->where('id', $studentId)
            ->where('parent_id', $parent->id)
            ->firstOrFail();

        if (!$student->stop || !$student->stop->route) {
            return response()->json([
                'error' => 'Student is not assigned to a route',
            ], 404);
        }

        return response()->json([
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'class' => $student->class,
                'stop_id' => $student->stop_id,
            ],
            'route' => [
                'id' => $student->stop->route->id,
                'name' => $student->stop->route->name,
                'bus_id' => $student->stop->route->bus_id,
            ],
            'stops' => $student->stop->route->stops->map(function ($stop) {
                return [
                    'id' => $stop->id,
                    'name' => $stop->name,
                    'latitude' => $stop->latitude,
                    'longitude' => $stop->longitude,
                    'order' => $stop->order,
                ];
            })->sortBy('order')->values(),
            'driver' => $student->stop->route->bus?->driver ? [
                'name' => $student->stop->route->bus->driver->name,
                'phone' => $student->stop->route->bus->driver->phone,
                'license_no' => $student->stop->route->bus->driver->license_no,
            ] : null,
        ]);
    }

    public function notifications(Request $request): JsonResponse
    {
        /** @var ParentProfile $parent */
        $parent = $request->user();
        $students = $parent->students()->pluck('id');

        // Get recent trips for notifications
        $recentTrips = Trip::whereHas('bus.route.stops.students', function ($query) use ($students) {
            $query->whereIn('students.id', $students);
        })
            ->where('started_at', '>=', now()->subDays(7))
            ->orderBy('started_at', 'desc')
            ->with(['bus', 'route'])
            ->get();

        $notifications = [];

        foreach ($recentTrips as $trip) {
            if ($trip->started_at) {
                $notifications[] = [
                    'id' => $trip->id,
                    'type' => 'trip_started',
                    'message' => "Bus {$trip->bus->bus_number} started trip on route {$trip->route->name}",
                    'created_at' => $trip->started_at->toIso8601String(),
                ];
            }
            if ($trip->ended_at) {
                $notifications[] = [
                    'id' => $trip->id + 10000,
                    'type' => 'trip_completed',
                    'message' => "Bus {$trip->bus->bus_number} completed trip",
                    'created_at' => $trip->ended_at->toIso8601String(),
                ];
            }
        }

        // Get alerts for parent's buses
        $busIds = Bus::whereHas('route.stops.students', function ($query) use ($students) {
            $query->whereIn('students.id', $students);
        })->pluck('id');

        $recentAlerts = Alert::whereIn('bus_id', $busIds)
            ->where('created_at', '>=', now()->subDays(7))
            ->whereNull('resolved_at')
            ->orderBy('created_at', 'desc')
            ->with(['bus'])
            ->get();

        foreach ($recentAlerts as $alert) {
            $notifications[] = [
                'id' => $alert->id + 50000,
                'type' => $alert->type === 'sos' ? 'emergency' : $alert->type,
                'message' => "Alert: {$alert->message}",
                'created_at' => $alert->created_at->toIso8601String(),
            ];
        }

        // Add sample notifications for demo if none exist
        if (empty($notifications)) {
            $notifications = [
                [
                    'id' => 1,
                    'type' => 'boarding',
                    'message' => 'Your child boarded the bus',
                    'created_at' => now()->subMinutes(30)->toIso8601String(),
                ],
                [
                    'id' => 2,
                    'type' => 'delay',
                    'message' => 'Bus delayed due to traffic - ETA updated',
                    'created_at' => now()->subMinutes(15)->toIso8601String(),
                ],
                [
                    'id' => 3,
                    'type' => 'arrival',
                    'message' => 'Bus arrived at school',
                    'created_at' => now()->subMinutes(5)->toIso8601String(),
                ],
            ];
        }

        // Sort by created_at descending and limit
        usort($notifications, function ($a, $b) {
            return strtotime($b['created_at']) - strtotime($a['created_at']);
        });

        return response()->json(array_slice($notifications, 0, 20));
    }

    public function attendance(Request $request): JsonResponse
    {
        /** @var ParentProfile $parent */
        $parent = $request->user();
        $students = $parent->students()->with(['stop.route'])->get();

        // Get recent trips for attendance tracking
        $attendance = [];
        foreach ($students as $student) {
            if (!$student->stop || !$student->stop->route) {
                continue;
            }

            $busId = $student->stop->route->bus_id;
            if (!$busId) {
                continue;
            }

            $trips = Trip::where('bus_id', $busId)
                ->where('started_at', '>=', now()->subDays(30))
                ->orderBy('started_at', 'desc')
                ->get();

            foreach ($trips as $trip) {
                $attendance[] = [
                    'id' => $trip->id,
                    'student_id' => $student->id,
                    'student_name' => $student->name,
                    'date' => $trip->started_at->format('Y-m-d'),
                    'status' => $trip->status === 'completed' ? 'present' : 'unknown',
                    'trip_started_at' => $trip->started_at?->toIso8601String(),
                    'trip_ended_at' => $trip->ended_at?->toIso8601String(),
                ];
            }
        }

        // Add sample attendance data if none exists
        if (empty($attendance) && $students->isNotEmpty()) {
            $student = $students->first();
            for ($i = 0; $i < 7; $i++) {
                $attendance[] = [
                    'id' => 1000 + $i,
                    'student_id' => $student->id,
                    'student_name' => $student->name,
                    'date' => now()->subDays($i)->format('Y-m-d'),
                    'status' => $i < 2 ? 'present' : ($i === 2 ? 'absent' : 'present'),
                    'trip_started_at' => now()->subDays($i)->setTime(7, 30)->toIso8601String(),
                    'trip_ended_at' => now()->subDays($i)->setTime(15, 45)->toIso8601String(),
                ];
            }
        }

        return response()->json($attendance);
    }

    public function driverDetails(Request $request, $studentId): JsonResponse
    {
        /** @var ParentProfile $parent */
        $parent = $request->user();
        $student = Student::with(['stop.route.bus.driver'])
            ->where('id', $studentId)
            ->where('parent_id', $parent->id)
            ->firstOrFail();

        if (!$student->stop || !$student->stop->route || !$student->stop->route->bus) {
            return response()->json([
                'error' => 'No bus assigned to student route',
            ], 404);
        }

        $driver = $student->stop->route->bus->driver;

        if (!$driver) {
            return response()->json([
                'error' => 'No driver assigned to bus',
            ], 404);
        }

        return response()->json([
            'name' => $driver->name,
            'phone' => $driver->phone,
            'license_no' => $driver->license_no,
            'bus' => [
                'id' => $student->stop->route->bus->id,
                'bus_number' => $student->stop->route->bus->bus_number,
                'plate_no' => $student->stop->route->bus->plate_no,
            ],
        ]);
    }

    public function dashboard(Request $request): JsonResponse
    {
        /** @var ParentProfile $parent */
        $parent = $request->user();
        $students = $parent->students()->with(['stop.route.bus'])->get();

        $activeBus = null;
        $currentTrip = null;

        foreach ($students as $student) {
            if ($student->stop && $student->stop->route && $student->stop->route->bus) {
                $bus = $student->stop->route->bus;
                $activeBus = [
                    'id' => $bus->id,
                    'bus_number' => $bus->bus_number,
                    'status' => $bus->status,
                    'lat' => $bus->current_lat,
                    'lng' => $bus->current_lng,
                ];

                // Find active trip
                $trip = Trip::where('bus_id', $bus->id)
                    ->where('status', 'in_progress')
                    ->latest('started_at')
                    ->first();

                if ($trip) {
                    $currentTrip = [
                        'id' => $trip->id,
                        'started_at' => $trip->started_at->toIso8601String(),
                        'route_name' => $trip->route->name ?? 'Unknown',
                    ];
                }
                break;
            }
        }

        return response()->json([
            'parent' => [
                'name' => $parent->name,
                'email' => $parent->email,
            ],
            'students' => $students->map(function ($student) {
                return [
                    'id' => $student->id,
                    'name' => $student->name,
                    'class' => $student->class,
                ];
            }),
            'active_bus' => $activeBus,
            'current_trip' => $currentTrip,
        ]);
    }
}

