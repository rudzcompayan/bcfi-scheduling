<?php

namespace App\Http\Controllers;

use App\Actions\ScheduleLesson;
use App\BookingStatus;
use App\Concerns\PresentsLessons;
use App\Exceptions\LessonConflictException;
use App\Http\Requests\StoreLessonRequest;
use App\Http\Requests\UpdateLessonRequest;
use App\LessonStatus;
use App\Models\Booking;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;
use App\ScheduleApprovalStatus;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    use PresentsLessons;

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $filters = $request->validate([
            'week' => ['nullable', 'date'],
            'instructor' => ['nullable', 'integer'],
            'room' => ['nullable', 'integer'],
        ]);

        if ($user->isFaculty()) {
            $filters['instructor'] = $user->id;
        }

        $weekStart = isset($filters['week'])
            ? Date::parse($filters['week'])->startOfWeek()
            : now()->startOfWeek();

        $lessons = Lesson::query()
            ->scheduled()
            ->with([
                'course:id,code,title',
                'instructor:id,name',
                'room:id,name,building,capacity',
                'bookings:id,lesson_id,user_id,status',
                'submitter:id,name',
                'reviewer:id,name',
            ])
            ->where('starts_at', '>=', $weekStart)
            ->where('starts_at', '<', $weekStart->addDays(7))
            ->when($user->isFaculty(), fn ($query) => $query->approved())
            ->when($user->isDean(), fn ($query) => $query->where(function ($q) use ($user) {
                $q->where('submitted_by', $user->id)->orWhere('approval_status', ScheduleApprovalStatus::Approved);
            }))
            ->when(isset($filters['instructor']), fn ($query) => $query->where('instructor_id', $filters['instructor']))
            ->when(isset($filters['room']), fn ($query) => $query->where('room_id', $filters['room']))
            ->orderBy('starts_at')
            ->get();

        $days = collect(range(0, 6))->map(fn (int $offset) => [
            'date' => $weekStart->addDays($offset)->toDateString(),
            'day_name' => $weekStart->addDays($offset)->shortDayName,
            'day_number' => $weekStart->addDays($offset)->day,
            'is_today' => $weekStart->addDays($offset)->isToday(),
        ])->all();

        return Inertia::render('schedule/index', [
            'lessons' => $lessons->map(fn (Lesson $lesson) => $this->presentLesson($lesson, $user))->all(),
            'weekStart' => $weekStart->toDateString(),
            'days' => $days,
            'filters' => [
                'instructor' => $filters['instructor'] ?? null,
                'room' => $filters['room'] ?? null,
            ],
            'instructors' => User::query()->instructors()->orderBy('name')->get(['id', 'name']),
            'rooms' => Room::query()->active()->orderBy('name')->get(['id', 'name']),
            'can' => [
                'create' => Gate::allows('create', Lesson::class),
                'filter_instructor' => ! $user->isFaculty(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Lesson::class);

        return Inertia::render('schedule/create', [
            'instructors' => User::query()->instructors()->orderBy('name')->get(['id', 'name']),
            'rooms' => Room::query()->active()->orderBy('name')->get(['id', 'name', 'capacity']),
            'courses' => Course::query()->active()->orderBy('code')->get(['id', 'code', 'title', 'instructor_id']),
            'defaultStartsAt' => now()->addDay()->setTime(9, 0)->format('Y-m-d\TH:i'),
            'canApproveDirectly' => $request->user()->canValidateSchedules(),
        ]);
    }

    public function store(StoreLessonRequest $request, ScheduleLesson $scheduler): RedirectResponse
    {
        $data = $request->validated();
        $data['status'] ??= LessonStatus::Scheduled->value;
        /** @var User $user */
        $user = $request->user();
        $data['submitted_by'] = $user->id;

        if (($data['approval_status'] ?? null) === ScheduleApprovalStatus::Approved->value && $user->canValidateSchedules()) {
            $data['reviewed_by'] = $user->id;
            $data['reviewed_at'] = now();
        }

        try {
            $lesson = $scheduler->create($data);
        } catch (LessonConflictException $exception) {
            throw ValidationException::withMessages($exception->conflicts);
        }

        $message = $lesson->approval_status === ScheduleApprovalStatus::Approved
            ? 'Lesson scheduled and approved.'
            : 'Lesson saved.';

        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return to_route('schedule.show', $lesson);
    }

    public function show(Request $request, Lesson $lesson): Response
    {
        /** @var User $user */
        $user = $request->user();

        $lesson->load([
            'course:id,code,title,description',
            'instructor:id,name,email',
            'room:id,name,building,capacity',
            'bookings:id,lesson_id,user_id,status,created_at',
            'bookings.user:id,name,email',
        ]);

        $myBooking = $lesson->bookings->firstWhere('user_id', $user->id);

        return Inertia::render('schedule/show', [
            'lesson' => $this->presentLesson($lesson, $user),
            'myBooking' => $myBooking === null ? null : [
                'id' => $myBooking->id,
                'status' => $myBooking->status->value,
            ],
            'attendees' => Gate::allows('update', $lesson)
                ? $lesson->bookings
                    ->filter(fn (Booking $booking) => $booking->status === BookingStatus::Confirmed)
                    ->values()
                    ->map(fn (Booking $booking) => [
                        'id' => $booking->id,
                        'name' => $booking->user->name,
                        'email' => $booking->user->email,
                        'booked_at' => $booking->created_at?->toIso8601String(),
                    ])->all()
                : null,
            'can' => [
                'cancel_booking' => $myBooking !== null
                    && $myBooking->status === BookingStatus::Confirmed
                    && Gate::allows('cancel', $myBooking),
            ],
        ]);
    }

    public function edit(Request $request, Lesson $lesson): Response
    {
        Gate::authorize('update', $lesson);

        /** @var User $user */
        $user = $request->user();

        $lesson->load([
            'course:id,code,title',
            'instructor:id,name',
            'room:id,name,capacity',
            'bookings:id,lesson_id,user_id,status',
        ]);

        return Inertia::render('schedule/edit', [
            'lesson' => $this->presentLesson($lesson, $user),
            'instructors' => User::query()->instructors()->orderBy('name')->get(['id', 'name']),
            'rooms' => Room::query()->active()->orderBy('name')->get(['id', 'name', 'capacity']),
            'courses' => Course::query()->active()->orderBy('code')->get(['id', 'code', 'title', 'instructor_id']),
            'canApproveDirectly' => $user->canValidateSchedules(),
        ]);
    }

    public function update(UpdateLessonRequest $request, Lesson $lesson, ScheduleLesson $scheduler): RedirectResponse
    {
        $data = $request->validated();
        $data['status'] ??= $lesson->status->value;
        /** @var User $user */
        $user = $request->user();

        if (($data['approval_status'] ?? null) === ScheduleApprovalStatus::Approved->value && $user->canValidateSchedules()) {
            $data['reviewed_by'] = $user->id;
            $data['reviewed_at'] = now();
            $data['rejection_comment'] = null;
        }

        if (($data['approval_status'] ?? null) === ScheduleApprovalStatus::Pending->value && $user->isDean()) {
            $data['reviewed_by'] = null;
            $data['reviewed_at'] = null;
            $data['rejection_comment'] = null;
        }

        try {
            $scheduler->update($lesson, $data);
        } catch (LessonConflictException $exception) {
            throw ValidationException::withMessages($exception->conflicts);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lesson updated.']);

        return to_route('schedule.show', $lesson);
    }

    public function approve(Request $request, Lesson $lesson): RedirectResponse
    {
        Gate::authorize('validate', $lesson);

        $lesson->forceFill([
            'approval_status' => ScheduleApprovalStatus::Approved,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
            'rejection_comment' => null,
        ])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Schedule approved.']);

        return back();
    }

    public function reject(Request $request, Lesson $lesson): RedirectResponse
    {
        Gate::authorize('validate', $lesson);

        $data = $request->validate([
            'rejection_comment' => ['required', 'string', 'max:2000'],
        ]);

        $lesson->forceFill([
            'approval_status' => ScheduleApprovalStatus::Rejected,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
            'rejection_comment' => $data['rejection_comment'],
        ])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Schedule declined with comment.']);

        return back();
    }

    public function submit(Request $request, Lesson $lesson): RedirectResponse
    {
        Gate::authorize('submit', $lesson);

        $lesson->forceFill([
            'approval_status' => ScheduleApprovalStatus::Pending,
            'submitted_by' => $lesson->submitted_by ?? $request->user()->id,
            'reviewed_by' => null,
            'reviewed_at' => null,
            'rejection_comment' => null,
        ])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Schedule submitted for validation.']);

        return back();
    }

    public function destroy(Lesson $lesson): RedirectResponse
    {
        Gate::authorize('delete', $lesson);

        $lesson->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lesson deleted.']);

        return to_route('schedule.index');
    }
}
