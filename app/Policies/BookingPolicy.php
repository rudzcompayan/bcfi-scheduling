<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function cancel(User $user, Booking $booking): bool
    {
        if ($booking->user_id === $user->id || $user->managesSchedules()) {
            return true;
        }

        return $user->isFaculty() && $booking->lesson->instructor_id === $user->id;
    }
}
