<?php

use App\Models\Course;
use App\Models\Room;
use App\Models\User;

it('allows administrators and registrars to create rooms and forbids other roles', function () {
    $payload = [
        'name' => 'Room 301',
        'building' => 'Science Wing',
        'capacity' => 24,
        'is_active' => true,
    ];

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('rooms.store'), $payload)
        ->assertRedirect(route('rooms.index'));

    $this->assertDatabaseHas('rooms', ['name' => 'Room 301', 'capacity' => 24]);

    $this->actingAs(User::factory()->registrar()->create())
        ->post(route('rooms.store'), ['name' => 'Room 302', 'building' => 'Main Hall', 'capacity' => 10, 'is_active' => true])
        ->assertRedirect(route('rooms.index'));

    $this->actingAs(User::factory()->faculty()->create())
        ->post(route('rooms.store'), ['name' => 'Room 303', 'capacity' => 10])
        ->assertForbidden();

    $this->actingAs(User::factory()->departmentHead()->create())
        ->post(route('rooms.store'), ['name' => 'Room 304', 'capacity' => 10])
        ->assertForbidden();
});

it('validates unique room names and positive capacity', function () {
    Room::factory()->create(['name' => 'Room 101']);

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('rooms.store'), ['name' => 'Room 101', 'capacity' => 0])
        ->assertSessionHasErrors(['name', 'capacity']);
});

it('allows administrators and registrars to create courses and forbids faculty', function () {
    $faculty = User::factory()->faculty()->create();

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('courses.store'), [
            'code' => 'PHYS-101',
            'title' => 'Physics I',
            'instructor_id' => $faculty->id,
        ])
        ->assertRedirect(route('courses.index'));

    $this->assertDatabaseHas('courses', [
        'code' => 'PHYS-101',
        'instructor_id' => $faculty->id,
    ]);

    $this->actingAs(User::factory()->registrar()->create())
        ->post(route('courses.store'), [
            'code' => 'PHYS-102',
            'title' => 'Physics II',
            'instructor_id' => $faculty->id,
        ])
        ->assertRedirect(route('courses.index'));

    $this->actingAs(User::factory()->faculty()->create())
        ->post(route('courses.store'), [
            'code' => 'PHYS-103',
            'title' => 'Physics III',
            'instructor_id' => $faculty->id,
        ])
        ->assertForbidden();
});

it('forbids department heads from creating courses', function () {
    $this->actingAs(User::factory()->departmentHead()->create())
        ->post(route('courses.store'), [
            'code' => 'PHYS-101',
            'title' => 'Physics I',
            'instructor_id' => User::factory()->faculty()->create()->id,
        ])
        ->assertForbidden();
});

it('rejects a course assigned to a non-faculty user', function () {
    $registrar = User::factory()->registrar()->create();

    $this->actingAs(User::factory()->administrator()->create())
        ->post(route('courses.store'), [
            'code' => 'PHYS-101',
            'title' => 'Physics I',
            'instructor_id' => $registrar->id,
        ])
        ->assertSessionHasErrors('instructor_id');
});

it('forbids faculty and department heads from editing courses', function () {
    $course = Course::factory()->create([
        'instructor_id' => User::factory()->faculty()->create()->id,
    ]);

    $this->actingAs(User::factory()->faculty()->create())
        ->patch(route('courses.update', $course), [
            'code' => $course->code,
            'title' => 'Changed title',
            'instructor_id' => $course->instructor_id,
        ])
        ->assertForbidden();

    $this->actingAs(User::factory()->departmentHead()->create())
        ->patch(route('courses.update', $course), [
            'code' => $course->code,
            'title' => 'Changed title 2',
            'instructor_id' => $course->instructor_id,
        ])
        ->assertForbidden();

    expect($course->fresh()->title)->not->toBe('Changed title');
});

it('allows administrators to delete rooms and courses', function () {
    $room = Room::factory()->create();
    $course = Course::factory()->create();

    $admin = User::factory()->administrator()->create();

    $this->actingAs($admin)
        ->delete(route('rooms.destroy', $room))
        ->assertRedirect(route('rooms.index'));

    $this->actingAs($admin)
        ->delete(route('courses.destroy', $course))
        ->assertRedirect(route('courses.index'));

    $this->assertDatabaseMissing('rooms', ['id' => $room->id]);
    $this->assertDatabaseMissing('courses', ['id' => $course->id]);
});
