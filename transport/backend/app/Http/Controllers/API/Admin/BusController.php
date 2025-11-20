<?php

namespace App\Http\Controllers\API\Admin;

use App\Events\BusLocationUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\BusRequest;
use App\Models\Bus;
use App\Models\Location;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Validator;

class BusController extends Controller
{
    public function index(): JsonResource
    {
        $buses = Bus::with('driver')->latest()->paginate(20);

        return JsonResource::collection($buses);
    }

    public function store(BusRequest $request): JsonResponse
    {
        $bus = Bus::create($request->validated());

        return response()->json($bus, 201);
    }

    public function show(Bus $bus): JsonResponse
    {
        return response()->json($bus->load('driver', 'route'));
    }

    public function live(): JsonResponse
    {
        $buses = Bus::with([
            'driver',
            'route.stops' => fn ($query) => $query->orderBy('order'),
        ])->get();

        return response()->json($buses);
    }

    public function update(BusRequest $request, Bus $bus): JsonResponse
    {
        $bus->update($request->validated());

        return response()->json($bus);
    }

    public function destroy(Bus $bus): JsonResponse
    {
        $bus->delete();

        return response()->json([], 204);
    }

    /**
     * Test endpoint to manually update bus location (for testing purposes)
     */
    public function testUpdateLocation(Request $request, Bus $bus): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'lat' => ['required', 'numeric', 'between:-90,90'],
            'lng' => ['required', 'numeric', 'between:-180,180'],
            'speed' => ['nullable', 'numeric', 'min:0'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $validator->validated();

        $bus->update([
            'current_lat' => $data['lat'],
            'current_lng' => $data['lng'],
        ]);

        $location = Location::create([
            'bus_id' => $bus->id,
            'lat' => $data['lat'],
            'lng' => $data['lng'],
            'speed' => $data['speed'] ?? 0,
        ]);

        BusLocationUpdated::dispatch($bus, [
            'bus_id' => $bus->id,
            'lat' => (float) $location->lat,
            'lng' => (float) $location->lng,
            'speed' => (float) ($location->speed ?? 0),
            'timestamp' => $location->created_at->toIso8601String(),
        ]);

        return response()->json([
            'message' => 'Location updated successfully',
            'location' => $location,
        ]);
    }
}

