<?php

namespace App\Broadcasting;

use App\Models\User;

class BusChannel
{
    /**
     * Authenticate the user's access to the channel.
     */
    public function join($user, int $busId): bool
    {
        if ($user instanceof User) {
            return true;
        }

        return method_exists($user, 'bus') ? $user->bus?->id === (int) $busId : true;
    }
}

