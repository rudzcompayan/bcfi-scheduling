<?php

namespace App\Policies;

use App\LessonStatus;
use App\Models\Lesson;
use App\Models\User;

class LessonPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Lesson $lesson): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->managesSchedules();
    }

    public function update(User $user, Lesson $lesson): bool
    {
        return $user->managesSchedules();
    }

    public function delete(User $user, Lesson $lesson): bool
    {
        return $this->update($user, $lesson);
    }

    public function book(User $user, Lesson $lesson): bool
    {
        return $lesson->status === LessonStatus::Scheduled && $lesson->instructor_id !== $user->id;
    }
}
