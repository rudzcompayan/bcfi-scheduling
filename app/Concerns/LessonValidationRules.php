<?php

namespace App\Concerns;

use App\LessonStatus;
use App\Models\Course;
use App\Models\Room;
use App\ScheduleApprovalStatus;
use App\UserRole;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Validation\Rule;

trait LessonValidationRules
{
    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->user()?->isFaculty()) {
            $this->merge(['instructor_id' => $this->user()->id]);
        }

        $lesson = $this->route('lesson');

        if (! $this->filled('status')) {
            $this->merge([
                'status' => $lesson?->status?->value ?? LessonStatus::Scheduled->value,
            ]);
        }

        if (! $this->filled('approval_status')) {
            $default = $this->user()?->isDean()
                ? ScheduleApprovalStatus::Pending->value
                : ScheduleApprovalStatus::Approved->value;

            $this->merge([
                'approval_status' => $lesson?->approval_status?->value ?? $default,
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    protected function lessonRules(): array
    {
        $allowedApprovalStatuses = $this->user()?->isDean()
            ? [ScheduleApprovalStatus::Draft->value, ScheduleApprovalStatus::Pending->value]
            : [ScheduleApprovalStatus::Draft->value, ScheduleApprovalStatus::Pending->value, ScheduleApprovalStatus::Approved->value];

        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'course_id' => ['nullable', 'integer', Rule::exists('courses', 'id')],
            'instructor_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', UserRole::Faculty->value)],
            'room_id' => ['nullable', 'integer', Rule::exists('rooms', 'id')->where('is_active', true)],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'capacity' => ['required', 'integer', 'min:1', 'max:500'],
            'status' => ['required', Rule::enum(LessonStatus::class)],
            'approval_status' => ['required', Rule::in($allowedApprovalStatuses)],
        ];
    }

    /**
     * @return array<int, \Closure>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->hasAny(['starts_at', 'ends_at', 'instructor_id', 'room_id', 'course_id', 'capacity'])) {
                    return;
                }

                $startsAt = $this->date('starts_at');
                $endsAt = $this->date('ends_at');

                if ($startsAt !== null && $endsAt !== null && $startsAt->diffInMinutes($endsAt) < 15) {
                    $validator->errors()->add('ends_at', 'The lesson must be at least 15 minutes long.');
                }

                $course = Course::find($this->integer('course_id'));

                if ($course !== null && $course->instructor_id !== $this->integer('instructor_id')) {
                    $validator->errors()->add('course_id', 'The selected course is not taught by this instructor.');
                }

                $room = Room::find($this->integer('room_id'));

                if ($room !== null && $this->integer('capacity') > $room->capacity) {
                    $validator->errors()->add('capacity', "The lesson capacity cannot exceed the room capacity of {$room->capacity}.");
                }
            },
        ];
    }
}
