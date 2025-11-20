<?php

namespace App\Policies;

use App\Models\Stop;
use App\Models\User;

class StopPolicy
{
    public function before(User $user, string $ability): bool|null
    {
        return $user->is_admin ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Stop $stop): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Stop $stop): bool
    {
        return true;
    }

    public function delete(User $user, Stop $stop): bool
    {
        return true;
    }
}

