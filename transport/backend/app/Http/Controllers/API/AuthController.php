<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ParentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    public function adminLogin(Request $request): JsonResponse
    {
        try {
            $credentials = $request->validate([
                'email' => ['required', 'email'],
                'password' => ['required', 'string'],
            ]);

            $user = User::where('email', $credentials['email'])->first();

            if (! $user) {
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            if (! Hash::check($credentials['password'], $user->password)) {
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            if (! $user->is_admin) {
                return response()->json(['message' => 'Access denied. Admin privileges required.'], 403);
            }

            $token = $user->createToken('admin-token', ['admin'])->plainTextToken;

            return response()->json([
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'is_admin' => $user->is_admin,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Admin login error: ' . $e->getMessage());
            return response()->json(['message' => 'Invalid credentials'], 401);
        }
    }

    public function parentLogin(Request $request): JsonResponse
    {
        try {
            $credentials = $request->validate([
                'email' => ['required', 'email'],
                'password' => ['required', 'string'],
            ]);

            $parent = ParentProfile::where('email', $credentials['email'])->first();

            if (! $parent || ! Hash::check($credentials['password'], $parent->password_hash)) {
                return response()->json(['message' => 'Invalid credentials'], 401);
            }

            $token = $parent->createToken('parent-token', ['parent'])->plainTextToken;

            return response()->json([
                'token' => $token,
                'parent' => $parent->load('students'),
            ]);
        } catch (\Exception $e) {
            Log::error('Parent login error: ' . $e->getMessage());
            return response()->json(['message' => 'Invalid credentials'], 401);
        }
    }
}

