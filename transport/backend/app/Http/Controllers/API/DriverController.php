<?php

namespace App\Http\Controllers\API;

use App\Events\AlertRaised;
use App\Events\BusLocationUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\DriverLocationRequest;
use App\Http\Requests\DriverLoginRequest;
use App\Models\Alert;
use App\Models\Bus;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class DriverController extends Controller
{
    private const SPEED_ALERT_THRESHOLD = 80;
    private const ROUTE_DEVIATION_THRESHOLD_KM = 1.5;

    public function login(DriverLoginRequest $request): JsonResponse
    {
        try {
            $driver = \App\Models\Driver::where('phone', $request->input('phone'))->first();

            if (! $driver || ! Hash::check($request->input('password'), $driver->password_hash)) {
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            $token = $driver->createToken('driver-token', ['driver'])->plainTextToken;

            return response()->json([
                'token' => $token,
                'driver' => $driver->load('bus'),
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }
    }

    public function startTrip(Request $request): JsonResponse
    {
        /** @var \App\Models\Driver $driver */
        $driver = $request->user();
        $bus = $driver->bus;

        if (! $bus) {
            return response()->json(['message' => 'Driver has no assigned bus'], 422);
        }

        if (! $bus->route) {
            return response()->json(['message' => 'Assigned bus has no route'], 422);
        }

        $activeTrip = Trip::where('bus_id', $bus->id)->whereNull('ended_at')->first();
        if ($activeTrip) {
            return response()->json(['message' => 'Trip already in progress'], 409);
        }

        $trip = Trip::create([
            'bus_id' => $bus->id,
            'route_id' => $bus->route->id,
            'status' => 'in_progress',
            'started_at' => now(),
        ]);

        $bus->update(['status' => 'en_route']);

        return response()->json(['trip' => $trip]);
    }

    public function updateLocation(DriverLocationRequest $request): JsonResponse
    {
        $data = $request->validated();
        $bus = Bus::with(['driver', 'route.stops'])->findOrFail($data['bus_id']);

        $bus->update([
            'current_lat' => $data['lat'],
            'current_lng' => $data['lng'],
        ]);

        $location = $bus->locations()->create($data);
        $speed = (float) ($location->speed ?? 0);
        $trip = Trip::where('bus_id', $bus->id)->whereNull('ended_at')->latest()->first();

        if ($speed >= self::SPEED_ALERT_THRESHOLD) {
            $this->raiseAlert(
                $bus,
                $trip,
                'speed',
                'High speed detected',
                'high',
                ['speed' => $speed]
            );
        }

        if ($this->isOffRoute($bus, (float) $location->lat, (float) $location->lng)) {
            $this->raiseAlert(
                $bus,
                $trip,
                'route_deviation',
                'Bus appears to be off its assigned route',
                'medium',
                ['lat' => (float) $location->lat, 'lng' => (float) $location->lng]
            );
        }

        BusLocationUpdated::dispatch($bus, [
            'bus_id' => $bus->id,
            'lat' => (float) $location->lat,
            'lng' => (float) $location->lng,
            'speed' => $speed,
            'timestamp' => $location->created_at->toIso8601String(),
        ]);

        return response()->json(['message' => 'Location updated']);
    }

    public function endTrip(Request $request): JsonResponse
    {
        /** @var \App\Models\Driver $driver */
        $driver = $request->user();
        $bus = $driver->bus;

        $trip = Trip::where('bus_id', $bus?->id)->whereNull('ended_at')->latest()->first();

        if (! $trip) {
            return response()->json(['message' => 'No active trip'], 404);
        }

        $trip->update([
            'ended_at' => now(),
            'status' => 'completed',
        ]);

        $bus?->update(['status' => 'idle']);

        return response()->json(['message' => 'Trip completed']);
    }

    public function sos(Request $request): JsonResponse
    {
        /** @var \App\Models\Driver $driver */
        $driver = $request->user();

        $bus = $driver->bus;
        $trip = Trip::where('bus_id', $bus?->id)->whereNull('ended_at')->latest()->first();

        BusLocationUpdated::dispatch($bus, [
            'bus_id' => $driver->bus?->id,
            'type' => 'sos',
            'timestamp' => now()->toIso8601String(),
        ]);

        if ($bus) {
            $this->raiseAlert(
                $bus,
                $trip,
                'sos',
                'Driver triggered SOS alert',
                'critical'
            );
        }

        return response()->json(['message' => 'SOS broadcasted']);
    }

    private function raiseAlert(Bus $bus, ?Trip $trip, string $type, string $message, string $severity = 'medium', array $payload = []): void
    {
        $alert = Alert::create([
            'bus_id' => $bus->id,
            'driver_id' => $bus->driver?->id,
            'trip_id' => $trip?->id,
            'type' => $type,
            'severity' => $severity,
            'message' => $message,
            'payload' => $payload,
        ]);

        AlertRaised::dispatch($alert);
    }

    private function isOffRoute(Bus $bus, float $lat, float $lng): bool
    {
        $stops = $bus->route?->stops;
        if (! $stops || $stops->isEmpty()) {
            return false;
        }

        $minDistance = $stops
            ->map(fn ($stop) => $this->haversine($lat, $lng, (float) $stop->latitude, (float) $stop->longitude))
            ->min();

        return $minDistance > self::ROUTE_DEVIATION_THRESHOLD_KM;
    }

    private function haversine(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadius = 6371; // km
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return $earthRadius * $c;
    }
}

