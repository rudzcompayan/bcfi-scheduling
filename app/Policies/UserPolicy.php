<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrator() || $user->isDean();
    }

    public function create(User $user): bool
    {
        return $user->isAdministrator() || $user->isDean();
    }

    public function update(User $user, User $model): bool
    {
        if ($user->isAdministrator()) {
            return true;
        }

        return $user->isDean() && $model->isFaculty() && $model->dean_id === $user->id;
    }

    public function delete(User $user, User $model): bool
    {
        if ($user->id === $model->id) {
            return false;
        }

        if ($user->isAdministrator()) {
            return true;
        }

        return $user->isDean() && $model->isFaculty() && $model->dean_id === $user->id;
    }
}
