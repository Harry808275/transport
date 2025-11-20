<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use Illuminate\Http\JsonResponse;

class AlertController extends Controller
{
    public function index(): JsonResponse
    {
        $alerts = Alert::with('bus', 'driver')
            ->latest()
            ->limit(50)
            ->get();

        return response()->json($alerts);
    }

    public function resolve(Alert $alert): JsonResponse
    {
        $alert->update(['resolved_at' => now()]);

        return response()->json($alert->fresh('bus', 'driver'));
    }
}

