<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\DriverRequest;
use App\Models\Driver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Hash;

class DriverController extends Controller
{
    public function index(): JsonResource
    {
        return JsonResource::collection(Driver::with('bus')->paginate(20));
    }

    public function store(DriverRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['password_hash'] = Hash::make($data['password']);
        unset($data['password']);

        $driver = Driver::create($data);

        return response()->json($driver, 201);
    }

    public function show(Driver $driver): JsonResponse
    {
        return response()->json($driver->load('bus'));
    }

    public function update(DriverRequest $request, Driver $driver): JsonResponse
    {
        $data = $request->validated();
        if (! empty($data['password'])) {
            $data['password_hash'] = Hash::make($data['password']);
        }
        unset($data['password']);

        $driver->update($data);

        return response()->json($driver);
    }

    public function destroy(Driver $driver): JsonResponse
    {
        $driver->delete();

        return response()->json([], 204);
    }
}

