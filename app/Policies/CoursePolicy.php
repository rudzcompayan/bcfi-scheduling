<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->managesSchedules();
    }

    public function update(User $user, Course $course): bool
    {
        return $user->managesSchedules();
    }

    public function delete(User $user, Course $course): bool
    {
        return $this->update($user, $course);
    }
}
