<?php

namespace App\Actions;

use App\BookingStatus;
use App\Exceptions\BookingException;
use App\LessonStatus;
use App\Models\Booking;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class ManageBooking
{
    public function book(Lesson $lesson, User $user): Booking
    {
        return DB::transaction(function () use ($lesson, $user): Booking {
            User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();
            $lockedLesson = Lesson::query()->whereKey($lesson->id)->lockForUpdate()->firstOrFail();

            if ($lockedLesson->status !== LessonStatus::Scheduled) {
                throw new BookingException('This lesson is not accepting bookings.');
            }

            if ($lockedLesson->starts_at->isPast()) {
                throw new BookingException('You cannot book a lesson that has already started.');
            }

            if ($lockedLesson->instructor_id === $user->id) {
                throw new BookingException('Instructors cannot book their own lessons.');
            }

            $existingBooking = Booking::query()
                ->where('lesson_id', $lockedLesson->id)
                ->where('user_id', $user->id)
                ->first();

            if ($existingBooking?->status === BookingStatus::Confirmed) {
                throw new BookingException('You are already booked for this lesson.');
            }

            $confirmedCount = Booking::query()
                ->where('lesson_id', $lockedLesson->id)
                ->confirmed()
                ->count();

            if ($confirmedCount >= $lockedLesson->capacity) {
                throw new BookingException('This lesson is full.');
            }

            $hasOverlappingBooking = Booking::query()
                ->confirmed()
                ->where('user_id', $user->id)
                ->whereHas('lesson', function (Builder $query) use ($lockedLesson): void {
                    $query->scheduled()->overlapping($lockedLesson->starts_at, $lockedLesson->ends_at);
                })
                ->exists();

            if ($hasOverlappingBooking) {
                throw new BookingException('You already have a lesson booked at this time.');
            }

            return Booking::query()->updateOrCreate(
                ['lesson_id' => $lockedLesson->id, 'user_id' => $user->id],
                ['status' => BookingStatus::Confirmed],
            );
        });
    }

    public function cancel(Booking $booking): void
    {
        DB::transaction(function () use ($booking): void {
            Booking::query()
                ->whereKey($booking->id)
                ->lockForUpdate()
                ->firstOrFail()
                ->update(['status' => BookingStatus::Cancelled]);
        });
    }
}
