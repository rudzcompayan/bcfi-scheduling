<?php

use App\BookingStatus;
use App\LessonStatus;
use App\Models\Booking;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;

function createBookableLesson(array $overrides = []): Lesson
{
    $startsAt = now()->addDay()->setTime(9, 0);

    return Lesson::factory()->create(array_merge([
        'instructor_id' => User::factory()->faculty()->create()->id,
        'room_id' => Room::factory()->create()->id,
        'starts_at' => $startsAt,
        'ends_at' => $startsAt->copy()->addHour(),
        'capacity' => 10,
        'status' => LessonStatus::Scheduled,
    ], $overrides));
}

it('allows a user to book an available lesson', function () {
    $lesson = createBookableLesson();
    $student = User::factory()->registrar()->create();

    $this->actingAs($student)
        ->post(route('schedule.bookings.store', $lesson))
        ->assertRedirect();

    $this->assertDatabaseHas('bookings', [
        'lesson_id' => $lesson->id,
        'user_id' => $student->id,
        'status' => BookingStatus::Confirmed->value,
    ]);

    $this->actingAs($student)
        ->get(route('schedule.show', $lesson))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('lesson.is_booked', true)
            ->where('lesson.seats_taken', 1));
});

it('prevents booking a lesson that overlaps another booked lesson', function () {
    $startsAt = now()->addDay()->setTime(9, 0);
    $first = createBookableLesson(['starts_at' => $startsAt, 'ends_at' => $startsAt->copy()->addHour()]);
    $second = createBookableLesson([
        'starts_at' => $startsAt->copy()->addMinutes(30),
        'ends_at' => $startsAt->copy()->addMinutes(90),
    ]);
    $student = User::factory()->registrar()->create();

    $this->actingAs($student)->post(route('schedule.bookings.store', $first))->assertRedirect();
    $this->actingAs($student)
        ->post(route('schedule.bookings.store', $second))
        ->assertSessionHasErrors('booking');

    $this->assertDatabaseMissing('bookings', [
        'lesson_id' => $second->id,
        'user_id' => $student->id,
    ]);
});

it('prevents booking when the lesson is full', function () {
    $lesson = createBookableLesson(['capacity' => 1]);
    Booking::factory()->create([
        'lesson_id' => $lesson->id,
        'user_id' => User::factory()->registrar()->create()->id,
        'status' => BookingStatus::Confirmed,
    ]);

    $this->actingAs(User::factory()->registrar()->create())
        ->post(route('schedule.bookings.store', $lesson))
        ->assertSessionHasErrors('booking');

    expect(Booking::query()->where('lesson_id', $lesson->id)->confirmed()->count())->toBe(1);
});

it('prevents booking a cancelled lesson', function () {
    $lesson = createBookableLesson(['status' => LessonStatus::Cancelled]);

    $this->actingAs(User::factory()->registrar()->create())
        ->post(route('schedule.bookings.store', $lesson))
        ->assertForbidden();
});

it('prevents booking a lesson that has already started', function () {
    $lesson = createBookableLesson([
        'starts_at' => now()->subHour(),
        'ends_at' => now()->addHour(),
    ]);

    $this->actingAs(User::factory()->registrar()->create())
        ->post(route('schedule.bookings.store', $lesson))
        ->assertSessionHasErrors('booking');
});

it('prevents a faculty member from booking their own lesson', function () {
    $faculty = User::factory()->faculty()->create();
    $lesson = createBookableLesson(['instructor_id' => $faculty->id]);

    $this->actingAs($faculty)
        ->post(route('schedule.bookings.store', $lesson))
        ->assertForbidden();
});

it('lets a user cancel their own booking and book again', function () {
    $lesson = createBookableLesson();
    $user = User::factory()->registrar()->create();
    Booking::factory()->create([
        'lesson_id' => $lesson->id,
        'user_id' => $user->id,
        'status' => BookingStatus::Confirmed,
    ]);

    $this->actingAs($user)
        ->delete(route('schedule.bookings.destroy', $lesson))
        ->assertRedirect();

    $this->assertDatabaseHas('bookings', [
        'lesson_id' => $lesson->id,
        'user_id' => $user->id,
        'status' => BookingStatus::Cancelled->value,
    ]);

    $this->actingAs($user)
        ->post(route('schedule.bookings.store', $lesson))
        ->assertRedirect();

    expect(Booking::query()->where('lesson_id', $lesson->id)->where('user_id', $user->id)->count())
        ->toBe(1)
        ->and(Booking::query()->where('lesson_id', $lesson->id)->where('user_id', $user->id)->confirmed()->count())
        ->toBe(1);
});

it('does not expose another users booking for cancellation', function () {
    $lesson = createBookableLesson();
    $booking = Booking::factory()->create([
        'lesson_id' => $lesson->id,
        'user_id' => User::factory()->registrar()->create()->id,
        'status' => BookingStatus::Confirmed,
    ]);

    $this->actingAs(User::factory()->registrar()->create())
        ->delete(route('schedule.bookings.destroy', $lesson))
        ->assertNotFound();

    expect($booking->fresh()->status)->toBe(BookingStatus::Confirmed);
});

it('allows the assigned faculty member to cancel a student booking', function () {
    $faculty = User::factory()->faculty()->create();
    $lesson = createBookableLesson(['instructor_id' => $faculty->id]);
    $booking = Booking::factory()->create([
        'lesson_id' => $lesson->id,
        'user_id' => User::factory()->registrar()->create()->id,
        'status' => BookingStatus::Confirmed,
    ]);

    $this->actingAs($faculty)
        ->delete(route('schedule.bookings.destroy', $lesson), ['booking_id' => $booking->id])
        ->assertRedirect();

    expect($booking->fresh()->status)->toBe(BookingStatus::Cancelled);
});
