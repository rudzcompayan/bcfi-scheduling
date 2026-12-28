<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCourseRequest;
use App\Http\Requests\UpdateCourseRequest;
use App\Models\Course;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(): Response
    {
        $courses = Course::query()
            ->with('instructor:id,name')
            ->withCount('lessons')
            ->orderBy('code')
            ->get()
            ->map(fn (Course $course) => [
                'id' => $course->id,
                'code' => $course->code,
                'title' => $course->title,
                'description' => $course->description,
                'is_active' => $course->is_active,
                'lessons_count' => $course->lessons_count,
                'instructor' => [
                    'id' => $course->instructor->id,
                    'name' => $course->instructor->name,
                ],
                'can' => [
                    'update' => Gate::allows('update', $course),
                    'delete' => Gate::allows('delete', $course),
                ],
            ])->all();

        return Inertia::render('courses/index', [
            'courses' => $courses,
            'instructors' => User::query()->instructors()->orderBy('name')->get(['id', 'name']),
            'can' => [
                'create' => Gate::allows('create', Course::class),
            ],
        ]);
    }

    public function store(StoreCourseRequest $request): RedirectResponse
    {
        Course::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Subject created.']);

        return to_route('courses.index');
    }

    public function update(UpdateCourseRequest $request, Course $course): RedirectResponse
    {
        $course->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Subject updated.']);

        return to_route('courses.index');
    }

    public function destroy(Course $course): RedirectResponse
    {
        Gate::authorize('delete', $course);

        $course->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Subject deleted.']);

        return to_route('courses.index');
    }
}
