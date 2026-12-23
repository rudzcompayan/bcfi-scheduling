<?php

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

it('forbids non-administrators from managing users', function () {
    $registrar = User::factory()->registrar()->create();

    $this->actingAs($registrar)
        ->get(route('users.index'))
        ->assertForbidden();

    $this->actingAs($registrar)
        ->post(route('users.store'), [
            'name' => 'Blocked User',
            'email' => 'blocked@example.com',
            'role' => UserRole::Faculty->value,
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
        ->assertForbidden();
});

it('allows administrators to update users and prevents deleting themselves', function () {
    $admin = User::factory()->administrator()->create();
    $user = User::factory()->faculty()->create();

    $this->actingAs($admin)
        ->patch(route('users.update', $user), [
            'name' => 'Updated Name',
            'email' => $user->email,
            'role' => UserRole::DepartmentHead->value,
        ])
        ->assertRedirect(route('users.index'));

    expect($user->fresh()->name)->toBe('Updated Name')
        ->and($user->fresh()->role)->toBe(UserRole::DepartmentHead);

    $this->actingAs($admin)
        ->delete(route('users.destroy', $admin))
        ->assertForbidden();
});
