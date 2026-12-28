<?php

use App\Models\Department;
use App\Models\User;
use App\UserRole;

it('allows administrators to view and create users', function () {
    $admin = User::factory()->administrator()->create();

    $this->actingAs($admin)
        ->get(route('users.index'))
        ->assertOk();

    $this->actingAs($admin)
        ->post(route('users.store'), [
            'name' => 'New Registrar',
            'email' => 'new.registrar@example.com',
            'role' => UserRole::Registrar->value,
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
        ->assertRedirect(route('users.index'));

    $this->assertDatabaseHas('users', [
        'email' => 'new.registrar@example.com',
        'role' => UserRole::Registrar->value,
    ]);
});

it('allows administrators to create dean users with department', function () {
    Department::query()->create(['code' => 'BSCS', 'name' => 'BS Computer Science']);
    $admin = User::factory()->administrator()->create();

    $this->actingAs($admin)
        ->post(route('users.store'), [
            'name' => 'BSCS Dean',
            'email' => 'dean.bscs@example.com',
            'role' => UserRole::Dean->value,
            'department' => 'BSCS',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
        ->assertRedirect(route('users.index'));

    $this->assertDatabaseHas('users', [
        'email' => 'dean.bscs@example.com',
        'role' => UserRole::Dean->value,
        'department' => 'BSCS',
    ]);
});

it('forbids registrars and faculty from managing users', function () {
    $registrar = User::factory()->registrar()->create();

    $this->actingAs($registrar)
        ->get(route('users.index'))
        ->assertForbidden();

    $this->actingAs(User::factory()->faculty()->create())
        ->get(route('users.index'))
        ->assertForbidden();
});

it('allows deans to create faculty members for their department', function () {
    Department::query()->create(['code' => 'BSCS', 'name' => 'BS Computer Science']);
    $dean = User::factory()->dean('BSCS')->create();

    $this->actingAs($dean)
        ->post(route('users.store'), [
            'name' => 'Faculty One',
            'email' => 'faculty.one@example.com',
            'role' => UserRole::Faculty->value,
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
        ->assertRedirect(route('users.index'));

    $this->assertDatabaseHas('users', [
        'email' => 'faculty.one@example.com',
        'role' => UserRole::Faculty->value,
        'department' => 'BSCS',
        'dean_id' => $dean->id,
    ]);
});

it('allows administrators to update users and prevents deleting themselves', function () {
    Department::query()->create(['code' => 'BSBA', 'name' => 'BS Business Administration']);
    $admin = User::factory()->administrator()->create();
    $user = User::factory()->faculty()->create();

    $this->actingAs($admin)
        ->patch(route('users.update', $user), [
            'name' => 'Updated Name',
            'email' => $user->email,
            'role' => UserRole::Dean->value,
            'department' => 'BSBA',
        ])
        ->assertRedirect(route('users.index'));

    expect($user->fresh()->name)->toBe('Updated Name')
        ->and($user->fresh()->role)->toBe(UserRole::Dean)
        ->and($user->fresh()->department)->toBe('BSBA');

    $this->actingAs($admin)
        ->delete(route('users.destroy', $admin))
        ->assertForbidden();
});
