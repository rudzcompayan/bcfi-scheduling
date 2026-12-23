<?php

use App\BookingStatus;
use App\LessonStatus;
use App\Models\Booking;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

function policyBooking(): Booking
{
    $lesson = Lesson::factory()->create([
        'instructor_id' => User::factory()->faculty()->create()->id,
        'room_id' => Room::factory()->create()->id,
        'status' => LessonStatus::Scheduled,
    ]);

    return Booking::factory()->create([
        'lesson_id' => $lesson->id,
        'user_id' => User::factory()->create()->id,
        'status' => BookingStatus::Confirmed,
    ]);
}

test('the booking owner, administrators, registrars, and the assigned faculty member may cancel a booking', function () {
    $booking = policyBooking();

    expect(Gate::forUser($booking->user)->allows('cancel', $booking))->toBeTrue()
        ->and(Gate::forUser(User::factory()->administrator()->create())->allows('cancel', $booking))->toBeTrue()
        ->and(Gate::forUser(User::factory()->registrar()->create())->allows('cancel', $booking))->toBeTrue()
        ->and(Gate::forUser($booking->lesson->instructor)->allows('cancel', $booking))->toBeTrue();
});

test('department heads and unrelated users may not cancel a booking', function () {
    $booking = policyBooking();

    expect(Gate::forUser(User::factory()->departmentHead()->create())->denies('cancel', $booking))->toBeTrue()
        ->and(Gate::forUser(User::factory()->create())->denies('cancel', $booking))->toBeTrue();
});
