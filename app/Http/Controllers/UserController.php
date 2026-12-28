<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\Department;
use App\Models\User;
use App\UserRole;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);

        /** @var User $actor */
        $actor = $request->user();

        $query = User::query()->latest();

        if ($actor->isDean()) {
            $query->where('dean_id', $actor->id)->where('role', UserRole::Faculty);
        }

        $users = $query->get()->map(fn (User $user) => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role->value,
            'role_label' => $user->role->label(),
            'department' => $user->department,
            'dean_id' => $user->dean_id,
            'created_at' => $user->created_at?->toDateString(),
            'can' => [
                'update' => Gate::allows('update', $user),
                'delete' => Gate::allows('delete', $user),
            ],
        ])->all();

        $roles = $actor->isAdministrator()
            ? collect(UserRole::cases())->map(fn (UserRole $role) => ['value' => $role->value, 'label' => $role->label()])->all()
            : [['value' => UserRole::Faculty->value, 'label' => UserRole::Faculty->label()]];

        return Inertia::render('users/index', [
            'users' => $users,
            'roles' => $roles,
            'departments' => Department::query()->orderBy('code')->get()->map(fn (Department $department) => [
                'value' => $department->code,
                'label' => $department->code.' - '.$department->name,
            ])->all(),
            'can' => [
                'create' => Gate::allows('create', User::class),
            ],
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $data = $request->validated();
        /** @var User $actor */
        $actor = $request->user();

        User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => $data['role'],
            'department' => $data['department'] ?? null,
            'dean_id' => $actor->isDean() ? $actor->id : null,
            'password' => $data['password'],
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'User created.']);

        return to_route('users.index');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();

        $user->forceFill([
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => $data['role'],
            'department' => $data['department'] ?? null,
        ]);

        if (! empty($data['password'])) {
            $user->password = $data['password'];
        }

        $user->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'User updated.']);

        return to_route('users.index');
    }

    public function destroy(User $user): RedirectResponse
    {
        Gate::authorize('delete', $user);

        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'User deleted.']);

        return to_route('users.index');
    }
}
