<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreDepartmentRequest;
use App\Http\Requests\UpdateDepartmentRequest;
use App\Models\Department;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DepartmentController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Department::class);

        $departments = Department::query()
            ->orderBy('code')
            ->get()
            ->map(fn (Department $department) => [
                'id' => $department->id,
                'code' => $department->code,
                'name' => $department->name,
                'can' => [
                    'update' => Gate::allows('update', $department),
                    'delete' => Gate::allows('delete', $department),
                ],
            ])->all();

        return Inertia::render('departments/index', [
            'departments' => $departments,
            'can' => [
                'create' => Gate::allows('create', Department::class),
            ],
        ]);
    }

    public function store(StoreDepartmentRequest $request): RedirectResponse
    {
        Department::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Department created.']);

        return to_route('departments.index');
    }

    public function update(UpdateDepartmentRequest $request, Department $department): RedirectResponse
    {
        $department->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Department updated.']);

        return to_route('departments.index');
    }

    public function destroy(Department $department): RedirectResponse
    {
        Gate::authorize('delete', $department);

        $department->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Department deleted.']);

        return to_route('departments.index');
    }
}
