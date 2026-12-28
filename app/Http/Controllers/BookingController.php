<?php

namespace App\Http\Controllers;

use App\Actions\ManageBooking;
use App\BookingStatus;
use App\Concerns\PresentsLessons;
use App\Exceptions\BookingException;
use App\Models\Booking;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    use PresentsLessons;

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        abort_if($user->isFaculty(), 403);

        $status = $request->string('status')->toString();

        $bookings = Booking::query()
            ->with([
                'lesson:id,course_id,instructor_id,room_id,title,description,starts_at,ends_at,capacity,status',
                'lesson.course:id,code,title',
                'lesson.instructor:id,name',
                'lesson.room:id,name,building,capacity',
                'lesson.bookings:id,lesson_id,user_id,status',
            ])
            ->where('user_id', $user->id)
            ->when($status === 'upcoming', fn ($query) => $query->whereHas('lesson', fn ($lessonQuery) => $lessonQuery->scheduled()->where('starts_at', '>=', now())))
            ->when($status === 'past', fn ($query) => $query->whereHas('lesson', fn ($lessonQuery) => $lessonQuery->where('starts_at', '<', now())))
            ->get()
            ->sortBy(fn (Booking $booking) => $booking->lesson?->starts_at)
            ->values();

        return Inertia::render('bookings/index', [
            'bookings' => $bookings->map(fn (Booking $booking) => [
                'id' => $booking->id,
                'status' => $booking->status->value,
                'can_cancel' => $booking->status === BookingStatus::Confirmed
                    && Gate::forUser($user)->allows('cancel', $booking),
                'lesson' => $this->presentLesson($booking->lesson, $user),
            ])->all(),
            'filters' => ['status' => in_array($status, ['upcoming', 'past', 'all'], true) ? $status : 'upcoming'],
        ]);
    }

    public function store(Request $request, Lesson $lesson, ManageBooking $bookings): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_if($user->isFaculty(), 403);

        Gate::forUser($user)->authorize('book', $lesson);

        try {
            $bookings->book($lesson, $user);
        } catch (BookingException $exception) {
            throw ValidationException::withMessages(['booking' => $exception->getMessage()]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'You are booked for this lesson.']);

        return back();
    }

    public function destroy(Request $request, Lesson $lesson, ManageBooking $bookings): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $booking = Booking::query()
            ->where('lesson_id', $lesson->id)
            ->when(
                $request->filled('booking_id'),
                fn ($query) => $query->whereKey($request->integer('booking_id')),
                fn ($query) => $query->where('user_id', $user->id),
            )
            ->firstOrFail();

        Gate::forUser($user)->authorize('cancel', $booking);

        $bookings->cancel($booking);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Your booking was cancelled.']);

        return back();
    }
}
