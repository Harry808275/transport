<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\TripRequest;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;

class TripController extends Controller
{
    public function index(): JsonResource
    {
        return JsonResource::collection(
            Trip::with('bus', 'route')->latest('started_at')->paginate(20)
        );
    }

    public function store(TripRequest $request): JsonResponse
    {
        $trip = Trip::create($request->validated());

        return response()->json($trip->load('bus', 'route'), 201);
    }

    public function show(Trip $trip): JsonResponse
    {
        return response()->json($trip->load('bus', 'route'));
    }

    public function update(TripRequest $request, Trip $trip): JsonResponse
    {
        $trip->update($request->validated());

        return response()->json($trip->load('bus', 'route'));
    }

    public function destroy(Trip $trip): JsonResponse
    {
        $trip->delete();

        return response()->json([], 204);
    }
}

