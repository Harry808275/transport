<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StopRequest;
use App\Models\Stop;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;

class StopController extends Controller
{
    public function index(): JsonResource
    {
        return JsonResource::collection(Stop::with('route')->orderBy('route_id')->orderBy('order')->paginate(50));
    }

    public function store(StopRequest $request): JsonResponse
    {
        $stop = Stop::create($request->validated());

        return response()->json($stop, 201);
    }

    public function show(Stop $stop): JsonResponse
    {
        return response()->json($stop->load('route'));
    }

    public function update(StopRequest $request, Stop $stop): JsonResponse
    {
        $stop->update($request->validated());

        return response()->json($stop);
    }

    public function destroy(Stop $stop): JsonResponse
    {
        $stop->delete();

        return response()->json([], 204);
    }
}

