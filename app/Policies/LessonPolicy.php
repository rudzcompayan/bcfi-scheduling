<?php

namespace App\Policies;

use App\LessonStatus;
use App\Models\Lesson;
use App\Models\User;
use App\ScheduleApprovalStatus;

class LessonPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Lesson $lesson): bool
    {
        if ($user->isAdministrator() || $user->isRegistrar()) {
            return true;
        }

        if ($user->isDean()) {
            return $lesson->submitted_by === $user->id || $lesson->approval_status === ScheduleApprovalStatus::Approved;
        }

        return $lesson->approval_status === ScheduleApprovalStatus::Approved
            && $lesson->instructor_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->managesSchedules();
    }

    public function update(User $user, Lesson $lesson): bool
    {
        if ($user->isAdministrator()) {
            return true;
        }

        if ($user->isDean()) {
            return $lesson->submitted_by === $user->id
                && in_array($lesson->approval_status, [ScheduleApprovalStatus::Draft, ScheduleApprovalStatus::Rejected, ScheduleApprovalStatus::Pending], true);
        }

        return false;
    }

    public function delete(User $user, Lesson $lesson): bool
    {
        if ($user->isAdministrator()) {
            return true;
        }

        return $user->isDean() && $lesson->submitted_by === $user->id;
    }

    public function validate(User $user, Lesson $lesson): bool
    {
        return $user->canValidateSchedules() && $lesson->approval_status === ScheduleApprovalStatus::Pending;
    }

    public function submit(User $user, Lesson $lesson): bool
    {
        if ($user->isAdministrator()) {
            return in_array($lesson->approval_status, [ScheduleApprovalStatus::Draft, ScheduleApprovalStatus::Rejected], true);
        }

        return $user->isDean()
            && $lesson->submitted_by === $user->id
            && in_array($lesson->approval_status, [ScheduleApprovalStatus::Draft, ScheduleApprovalStatus::Rejected], true);
    }

    public function book(User $user, Lesson $lesson): bool
    {
        return ! $user->isFaculty()
            && $lesson->approval_status === ScheduleApprovalStatus::Approved
            && $lesson->status === LessonStatus::Scheduled
            && $lesson->instructor_id !== $user->id;
    }
}
