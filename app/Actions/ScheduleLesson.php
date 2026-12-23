<?php

namespace App\Actions;

use App\Exceptions\LessonConflictException;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ScheduleLesson
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Lesson
    {
        return DB::transaction(function () use ($data): Lesson {
            $this->lockResources(
                (int) $data['instructor_id'],
                isset($data['room_id']) ? (int) $data['room_id'] : null,
            );

            $conflicts = $this->detectConflicts(
                $data['starts_at'],
                $data['ends_at'],
                (int) $data['instructor_id'],
                isset($data['room_id']) ? (int) $data['room_id'] : null,
            );

            if ($conflicts !== []) {
                throw new LessonConflictException($conflicts);
            }

            return Lesson::create($data);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Lesson $lesson, array $data): Lesson
    {
        return DB::transaction(function () use ($lesson, $data): Lesson {
            $this->lockResources(
                (int) $data['instructor_id'],
                isset($data['room_id']) ? (int) $data['room_id'] : null,
            );

            $conflicts = $this->detectConflicts(
                $data['starts_at'],
                $data['ends_at'],
                (int) $data['instructor_id'],
                isset($data['room_id']) ? (int) $data['room_id'] : null,
                $lesson->id,
            );

            if ($conflicts !== []) {
                throw new LessonConflictException($conflicts);
            }

            $lesson->update($data);

            return $lesson->refresh();
        });
    }

    /**
     * @return array<string, string>
     */
    public function detectConflicts(
        Carbon|string $startsAt,
        Carbon|string $endsAt,
        int $instructorId,
        ?int $roomId = null,
        ?int $ignoreLessonId = null,
    ): array {
        $startsAt = Carbon::parse($startsAt);
        $endsAt = Carbon::parse($endsAt);
        $conflicts = [];

        $instructorLesson = $this->overlappingLessons($startsAt, $endsAt, $ignoreLessonId)
            ->where('instructor_id', $instructorId)
            ->with('instructor:id,name')
            ->first();

        if ($instructorLesson !== null) {
            $conflicts['starts_at'] = sprintf(
                '%s already has "%s" scheduled from %s to %s.',
                $instructorLesson->instructor->name,
                $instructorLesson->title,
                $instructorLesson->starts_at->format('g:i A'),
                $instructorLesson->ends_at->format('g:i A'),
            );
        }

        if ($roomId !== null) {
            $roomLesson = $this->overlappingLessons($startsAt, $endsAt, $ignoreLessonId)
                ->where('room_id', $roomId)
                ->with('room:id,name')
                ->first();

            if ($roomLesson !== null) {
                $conflicts['room_id'] = sprintf(
                    '%s is already booked for "%s" from %s to %s.',
                    $roomLesson->room->name,
                    $roomLesson->title,
                    $roomLesson->starts_at->format('g:i A'),
                    $roomLesson->ends_at->format('g:i A'),
                );
            }
        }

        return $conflicts;
    }

    /**
     * @return Builder<Lesson>
     */
    private function overlappingLessons(Carbon $startsAt, Carbon $endsAt, ?int $ignoreLessonId): Builder
    {
        return Lesson::query()
            ->scheduled()
            ->overlapping($startsAt, $endsAt)
            ->when($ignoreLessonId !== null, fn (Builder $query) => $query->whereKeyNot($ignoreLessonId));
    }

    private function lockResources(int $instructorId, ?int $roomId): void
    {
        User::query()->whereKey($instructorId)->lockForUpdate()->firstOrFail();

        if ($roomId !== null) {
            Room::query()->whereKey($roomId)->lockForUpdate()->firstOrFail();
        }
    }
}
