<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAbilities
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$abilities
     */
    public function handle(Request $request, Closure $next, string ...$abilities): Response
    {
        if (! $request->user() || ! $request->user()->currentAccessToken()) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $tokenAbilities = $request->user()->currentAccessToken()->abilities ?? [];

        foreach ($abilities as $ability) {
            if (! in_array($ability, $tokenAbilities)) {
                return response()->json(['message' => 'Insufficient permissions.'], 403);
            }
        }

        return $next($request);
    }
}
