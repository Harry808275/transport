<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\RouteRequest;
use App\Models\Route;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;

class RouteController extends Controller
{
    public function index(): JsonResource
    {
        return JsonResource::collection(Route::with('bus', 'stops')->paginate(20));
    }

    public function store(RouteRequest $request): JsonResponse
    {
        $route = Route::create($request->validated());

        return response()->json($route, 201);
    }

    public function show(Route $route): JsonResponse
    {
        return response()->json($route->load('bus', 'stops'));
    }

    public function update(RouteRequest $request, Route $route): JsonResponse
    {
        $route->update($request->validated());

        return response()->json($route);
    }

    public function destroy(Route $route): JsonResponse
    {
        $route->delete();

        return response()->json([], 204);
    }
}

