<?php

namespace App\Concerns;

use App\BookingStatus;
use App\Models\Lesson;
use App\Models\User;
use App\ScheduleApprovalStatus;
use Illuminate\Support\Facades\Gate;

trait PresentsLessons
{
    /**
     * @return array<string, mixed>
     */
    protected function presentLesson(Lesson $lesson, User $user): array
    {
        $confirmedBookings = $lesson->bookings->where('status', BookingStatus::Confirmed);
        $seatsTaken = $confirmedBookings->count();

        $approvalStatus = $lesson->approval_status ?? ScheduleApprovalStatus::Approved;

        return [
            'id' => $lesson->id,
            'title' => $lesson->title,
            'description' => $lesson->description,
            'status' => $lesson->status->value,
            'approval_status' => $approvalStatus->value,
            'approval_status_label' => $approvalStatus->label(),
            'rejection_comment' => $lesson->rejection_comment,
            'submitted_by' => $lesson->submitted_by,
            'reviewed_at' => $lesson->reviewed_at?->toIso8601String(),
            'starts_at' => $lesson->starts_at->toIso8601String(),
            'ends_at' => $lesson->ends_at->toIso8601String(),
            'starts_at_input' => $lesson->starts_at->format('Y-m-d\TH:i'),
            'ends_at_input' => $lesson->ends_at->format('Y-m-d\TH:i'),
            'capacity' => $lesson->capacity,
            'seats_taken' => $seatsTaken,
            'seats_available' => max(0, $lesson->capacity - $seatsTaken),
            'is_booked' => $confirmedBookings->contains('user_id', $user->id),
            'course' => $lesson->course === null ? null : [
                'id' => $lesson->course->id,
                'code' => $lesson->course->code,
                'title' => $lesson->course->title,
            ],
            'instructor' => [
                'id' => $lesson->instructor->id,
                'name' => $lesson->instructor->name,
            ],
            'room' => $lesson->room === null ? null : [
                'id' => $lesson->room->id,
                'name' => $lesson->room->name,
                'building' => $lesson->room->building,
                'capacity' => $lesson->room->capacity,
            ],
            'can' => [
                'book' => Gate::forUser($user)->allows('book', $lesson),
                'update' => Gate::forUser($user)->allows('update', $lesson),
                'delete' => Gate::forUser($user)->allows('delete', $lesson),
                'validate' => Gate::forUser($user)->allows('validate', $lesson),
                'submit' => Gate::forUser($user)->allows('submit', $lesson),
            ],
        ];
    }
}
