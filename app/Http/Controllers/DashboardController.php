<?php

namespace App\Http\Controllers;

use App\Concerns\PresentsLessons;
use App\Models\Booking;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    use PresentsLessons;

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $upcomingLessons = Lesson::query()
            ->scheduled()
            ->with(['course:id,code,title', 'instructor:id,name', 'room:id,name,building,capacity', 'bookings:id,lesson_id,user_id,status'])
            ->where('starts_at', '>=', now())
            ->orderBy('starts_at')
            ->limit(6)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => [
                'upcoming_lessons' => Lesson::query()->scheduled()->where('starts_at', '>=', now())->count(),
                'active_courses' => Course::query()->active()->count(),
                'active_rooms' => Room::query()->active()->count(),
                'my_bookings' => Booking::query()
                    ->confirmed()
                    ->where('user_id', $user->id)
                    ->whereHas('lesson', fn ($query) => $query->scheduled()->where('starts_at', '>=', now()))
                    ->count(),
            ],
            'upcomingLessons' => $upcomingLessons->map(fn (Lesson $lesson) => $this->presentLesson($lesson, $user))->all(),
            'canManageSchedule' => $user->can('create', Lesson::class),
        ]);
    }
}
