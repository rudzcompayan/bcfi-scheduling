<?php

use App\LessonStatus;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;
use App\ScheduleApprovalStatus;
use Inertia\Testing\AssertableInertia as Assert;

function scheduleLessonPayload(array $overrides = []): array
{
    $startsAt = now()->addDay()->setTime(9, 0);

    return array_merge([
        'title' => 'Introduction to Algebra',
        'instructor_id' => User::factory()->faculty()->create()->id,
        'room_id' => Room::factory()->create()->id,
        'course_id' => null,
        'starts_at' => $startsAt->format('Y-m-d\TH:i'),
        'ends_at' => $startsAt->copy()->addHour()->format('Y-m-d\TH:i'),
        'capacity' => 15,
        'status' => LessonStatus::Scheduled->value,
    ], $overrides);
}

it('redirects guests to the login page when viewing the schedule', function () {
    $this->get(route('schedule.index'))->assertRedirect(route('login'));
});

it('forbids faculty from creating lessons but allows deans', function () {
    $this->actingAs(User::factory()->faculty()->create())
        ->post(route('schedule.store'), scheduleLessonPayload())
        ->assertForbidden();

    expect(Lesson::query()->count())->toBe(0);

    $dean = User::factory()->dean('BSCS')->create();
    $faculty = User::factory()->faculty()->create(['dean_id' => $dean->id, 'department' => $dean->department]);
    $room = Room::factory()->create(['capacity' => 20]);

    $this->actingAs($dean)
        ->post(route('schedule.store'), scheduleLessonPayload([
            'instructor_id' => $faculty->id,
            'room_id' => $room->id,
            'approval_status' => ScheduleApprovalStatus::Pending->value,
        ]))
        ->assertRedirect();

    expect(Lesson::query()->count())->toBe(1);
});

it('allows an administrator to schedule a lesson', function () {
    $faculty = User::factory()->faculty()->create();
    $room = Room::factory()->create(['capacity' => 20]);
    $payload = scheduleLessonPayload(['instructor_id' => $faculty->id, 'room_id' => $room->id]);

    $response = $this->actingAs(User::factory()->administrator()->create())->post(route('schedule.store'), $payload);

    $response->assertRedirect();
    $this->assertDatabaseHas('lessons', [
        'title' => 'Introduction to Algebra',
        'instructor_id' => $faculty->id,
        'room_id' => $room->id,
    ]);
});

it('allows a registrar to schedule a lesson', function () {
    $faculty = User::factory()->faculty()->create();
    $room = Room::factory()->create(['capacity' => 20]);

    $this->actingAs(User::factory()->registrar()->create())
        ->post(route('schedule.store'), scheduleLessonPayload(['instructor_id' => $faculty->id, 'room_id' => $room->id]))
        ->assertRedirect();

    $this->assertDatabaseHas('lessons', [
        'title' => 'Introduction to Algebra',
        'instructor_id' => $faculty->id,
    ]);
});

it('defaults status to scheduled when creating a lesson', function () {
    $faculty = User::factory()->faculty()->create();
    $room = Room::factory()->create(['capacity' => 20]);
    $payload = scheduleLessonPayload(['instructor_id' => $faculty->id, 'room_id' => $room->id]);
    unset($payload['status']);

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('schedule.store'), $payload)
        ->assertRedirect();

    $this->assertDatabaseHas('lessons', [
        'title' => 'Introduction to Algebra',
        'instructor_id' => $faculty->id,
        'status' => LessonStatus::Scheduled->value,
    ]);
});

it('rejects overlapping lessons for the same faculty member', function () {
    $faculty = User::factory()->faculty()->create();
    $existing = Lesson::factory()->create([
        'instructor_id' => $faculty->id,
        'room_id' => Room::factory()->create()->id,
        'starts_at' => now()->addDay()->setTime(9, 0),
        'ends_at' => now()->addDay()->setTime(10, 30),
    ]);

    $payload = scheduleLessonPayload([
        'instructor_id' => $faculty->id,
        'room_id' => Room::factory()->create(['capacity' => 30])->id,
        'starts_at' => now()->addDay()->setTime(10, 0)->format('Y-m-d\TH:i'),
        'ends_at' => now()->addDay()->setTime(11, 0)->format('Y-m-d\TH:i'),
    ]);

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('schedule.store'), $payload)
        ->assertSessionHasErrors('starts_at');

    expect(Lesson::query()->count())->toBe(1)
        ->and($existing->fresh()->title)->not->toBe('Introduction to Algebra');
});

it('rejects overlapping lessons in the same room', function () {
    $room = Room::factory()->create(['capacity' => 30]);
    Lesson::factory()->create([
        'instructor_id' => User::factory()->faculty()->create()->id,
        'room_id' => $room->id,
        'starts_at' => now()->addDay()->setTime(9, 0),
        'ends_at' => now()->addDay()->setTime(10, 30),
    ]);

    $payload = scheduleLessonPayload([
        'room_id' => $room->id,
        'starts_at' => now()->addDay()->setTime(10, 0)->format('Y-m-d\TH:i'),
        'ends_at' => now()->addDay()->setTime(11, 0)->format('Y-m-d\TH:i'),
    ]);

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('schedule.store'), $payload)
        ->assertSessionHasErrors('room_id');

    expect(Lesson::query()->count())->toBe(1);
});

it('allows updating a lesson without conflicting with itself', function () {
    $faculty = User::factory()->faculty()->create();
    $lesson = Lesson::factory()->create([
        'instructor_id' => $faculty->id,
        'room_id' => Room::factory()->create(['capacity' => 30])->id,
        'starts_at' => now()->addDay()->setTime(9, 0),
        'ends_at' => now()->addDay()->setTime(10, 30),
    ]);

    $this->actingAs(User::factory()->administrator()->create())
        ->patch(route('schedule.update', $lesson), [
            'title' => 'Updated title',
            'instructor_id' => $faculty->id,
            'room_id' => $lesson->room_id,
            'starts_at' => $lesson->starts_at->format('Y-m-d\TH:i'),
            'ends_at' => $lesson->ends_at->format('Y-m-d\TH:i'),
            'capacity' => 18,
            'status' => LessonStatus::Scheduled->value,
        ])
        ->assertRedirect(route('schedule.show', $lesson));

    expect($lesson->fresh()->title)->toBe('Updated title')
        ->and($lesson->fresh()->capacity)->toBe(18);
});

it('forbids faculty from editing lessons', function () {
    $faculty = User::factory()->faculty()->create();
    $lesson = Lesson::factory()->create([
        'instructor_id' => $faculty->id,
        'room_id' => Room::factory()->create()->id,
    ]);

    $this->actingAs($faculty)
        ->patch(route('schedule.update', $lesson), [
            'title' => 'Hijacked',
            'instructor_id' => $lesson->instructor_id,
            'room_id' => $lesson->room_id,
            'starts_at' => $lesson->starts_at->format('Y-m-d\TH:i'),
            'ends_at' => $lesson->ends_at->format('Y-m-d\TH:i'),
            'capacity' => 10,
            'status' => LessonStatus::Scheduled->value,
        ])
        ->assertForbidden();

    expect($lesson->fresh()->title)->not->toBe('Hijacked');
});

it('allows an administrator to delete a lesson', function () {
    $lesson = Lesson::factory()->create([
        'instructor_id' => User::factory()->faculty()->create()->id,
        'room_id' => Room::factory()->create()->id,
    ]);

    $this->actingAs(User::factory()->administrator()->create())
        ->delete(route('schedule.destroy', $lesson))
        ->assertRedirect(route('schedule.index'));

    $this->assertDatabaseMissing('lessons', ['id' => $lesson->id]);
});

it('rejects lessons shorter than 15 minutes', function () {
    $startsAt = now()->addDay()->setTime(9, 0);

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('schedule.store'), scheduleLessonPayload([
            'starts_at' => $startsAt->format('Y-m-d\TH:i'),
            'ends_at' => $startsAt->copy()->addMinutes(10)->format('Y-m-d\TH:i'),
        ]))
        ->assertSessionHasErrors('ends_at');
});

it('rejects capacity greater than the selected room capacity', function () {
    $room = Room::factory()->create(['capacity' => 8]);

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('schedule.store'), scheduleLessonPayload([
            'room_id' => $room->id,
            'capacity' => 20,
        ]))
        ->assertSessionHasErrors('capacity');
});

it('rejects a course not taught by the selected faculty member', function () {
    $course = Course::factory()->create();

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('schedule.store'), scheduleLessonPayload([
            'course_id' => $course->id,
        ]))
        ->assertSessionHasErrors('course_id');
});

it('filters the weekly calendar by faculty member', function () {
    $facultyOne = User::factory()->faculty()->create();
    $facultyTwo = User::factory()->faculty()->create();
    $weekStart = now()->startOfWeek();

    Lesson::factory()->create([
        'instructor_id' => $facultyOne->id,
        'room_id' => Room::factory()->create()->id,
        'starts_at' => $weekStart->copy()->addDay()->setTime(9, 0),
        'ends_at' => $weekStart->copy()->addDay()->setTime(10, 0),
    ]);
    Lesson::factory()->create([
        'instructor_id' => $facultyTwo->id,
        'room_id' => Room::factory()->create()->id,
        'starts_at' => $weekStart->copy()->addDay()->setTime(11, 0),
        'ends_at' => $weekStart->copy()->addDay()->setTime(12, 0),
    ]);

    $this->actingAs(User::factory()->administrator()->create())
        ->get(route('schedule.index', ['week' => $weekStart->toDateString(), 'instructor' => $facultyOne->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('schedule/index')
            ->has('lessons', 1)
            ->where('lessons.0.instructor.id', $facultyOne->id));
});

it('shows only assigned lessons to faculty on the calendar', function () {
    $faculty = User::factory()->faculty()->create();
    $otherFaculty = User::factory()->faculty()->create();
    $weekStart = now()->startOfWeek();

    Lesson::factory()->create([
        'instructor_id' => $faculty->id,
        'room_id' => Room::factory()->create()->id,
        'starts_at' => $weekStart->copy()->addDay()->setTime(9, 0),
        'ends_at' => $weekStart->copy()->addDay()->setTime(10, 0),
    ]);
    Lesson::factory()->create([
        'instructor_id' => $otherFaculty->id,
        'room_id' => Room::factory()->create()->id,
        'starts_at' => $weekStart->copy()->addDay()->setTime(11, 0),
        'ends_at' => $weekStart->copy()->addDay()->setTime(12, 0),
    ]);

    $this->actingAs($faculty)
        ->get(route('schedule.index', ['week' => $weekStart->toDateString()]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('schedule/index')
            ->has('lessons', 1)
            ->where('lessons.0.instructor.id', $faculty->id)
            ->where('can.filter_instructor', false));
});
