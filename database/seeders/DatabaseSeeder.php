<?php

namespace Database\Seeders;

use App\Actions\ManageBooking;
use App\Actions\ScheduleLesson;
use App\BookingStatus;
use App\LessonStatus;
use App\Models\Booking;
use App\Models\Course;
use App\Models\Department;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;
use App\ScheduleApprovalStatus;
use App\UserRole;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        foreach ([
            ['code' => 'BSBA', 'name' => 'Bachelor of Science in Business Administration'],
            ['code' => 'BSCS', 'name' => 'Bachelor of Science in Computer Science'],
            ['code' => 'BSN', 'name' => 'Bachelor of Science in Nursing'],
            ['code' => 'BSC', 'name' => 'Bachelor of Science in Criminology'],
            ['code' => 'BSED', 'name' => 'Bachelor of Secondary Education'],
        ] as $department) {
            Department::query()->updateOrCreate(['code' => $department['code']], $department);
        }

        $password = Hash::make('password');

        $administrator = User::factory()->create([
            'name' => 'Alex Morgan',
            'email' => 'admin@example.com',
            'role' => UserRole::Administrator,
            'password' => $password,
        ]);

        $registrar = User::factory()->create([
            'name' => 'Jamie Santos',
            'email' => 'registrar@example.com',
            'role' => UserRole::Registrar,
            'password' => $password,
        ]);

        $deanBscs = User::factory()->create([
            'name' => 'Pat Cruz',
            'email' => 'dean.bscs@example.com',
            'role' => UserRole::Dean,
            'department' => 'BSCS',
            'password' => $password,
        ]);

        $deanBsba = User::factory()->create([
            'name' => 'Maria Reyes',
            'email' => 'dean.bsba@example.com',
            'role' => UserRole::Dean,
            'department' => 'BSBA',
            'password' => $password,
        ]);

        $deanBsn = User::factory()->create([
            'name' => 'Liza Dela Cruz',
            'email' => 'dean.bsn@example.com',
            'role' => UserRole::Dean,
            'department' => 'BSN',
            'password' => $password,
        ]);

        $deanBsc = User::factory()->create([
            'name' => 'Ramon Garcia',
            'email' => 'dean.bsc@example.com',
            'role' => UserRole::Dean,
            'department' => 'BSC',
            'password' => $password,
        ]);

        $deanBsed = User::factory()->create([
            'name' => 'Elena Flores',
            'email' => 'dean.bsed@example.com',
            'role' => UserRole::Dean,
            'department' => 'BSED',
            'password' => $password,
        ]);

        $facultyOne = User::factory()->create([
            'name' => 'Dana Reynolds',
            'email' => 'faculty1@example.com',
            'role' => UserRole::Faculty,
            'department' => 'BSCS',
            'dean_id' => $deanBscs->id,
            'password' => $password,
        ]);

        $facultyTwo = User::factory()->create([
            'name' => 'Jordan Lee',
            'email' => 'faculty2@example.com',
            'role' => UserRole::Faculty,
            'department' => 'BSCS',
            'dean_id' => $deanBscs->id,
            'password' => $password,
        ]);

        $students = collect([$administrator, $registrar, $deanBscs]);

        $rooms = [
            Room::create(['name' => 'Room 101', 'building' => 'Main Hall', 'capacity' => 24]),
            Room::create(['name' => 'Room 204', 'building' => 'Science Wing', 'capacity' => 16]),
            Room::create(['name' => 'Studio A', 'building' => 'Arts Center', 'capacity' => 12]),
        ];

        $courses = [
            Course::create([
                'code' => 'MATH-201',
                'title' => 'Calculus II',
                'description' => 'Integration techniques and applications.',
                'instructor_id' => $facultyOne->id,
            ]),
            Course::create([
                'code' => 'MATH-305',
                'title' => 'Linear Algebra',
                'description' => 'Vector spaces, matrices, and linear transformations.',
                'instructor_id' => $facultyOne->id,
            ]),
            Course::create([
                'code' => 'CS-150',
                'title' => 'Web Development',
                'description' => 'Modern frontend and backend web fundamentals.',
                'instructor_id' => $facultyTwo->id,
            ]),
            Course::create([
                'code' => 'CS-310',
                'title' => 'Database Systems',
                'description' => 'Relational modeling, indexing, and query optimization.',
                'instructor_id' => $facultyTwo->id,
            ]),
        ];

        $scheduler = app(ScheduleLesson::class);
        $bookingManager = app(ManageBooking::class);
        $weekStart = now()->startOfWeek();
        $slots = [
            ['09:00', '10:30'],
            ['11:00', '12:30'],
            ['14:00', '15:30'],
        ];

        $scheduledLessons = [];

        foreach (range(0, 4) as $dayOffset) {
            $day = $weekStart->copy()->addDays($dayOffset);

            foreach ($slots as $slotIndex => [$startTime, $endTime]) {
                $courseIndex = ($dayOffset + $slotIndex) % count($courses);
                $course = $courses[$courseIndex];
                $instructor = $course->instructor_id === $facultyOne->id
                    ? $facultyOne
                    : $facultyTwo;
                $roomIndex = ($dayOffset + $slotIndex) % count($rooms);

                $scheduledLessons[] = $scheduler->create([
                    'course_id' => $course->id,
                    'instructor_id' => $instructor->id,
                    'room_id' => $rooms[$roomIndex]->id,
                    'title' => $course->title,
                    'description' => $course->description,
                    'starts_at' => $day->copy()->setTimeFromTimeString($startTime),
                    'ends_at' => $day->copy()->setTimeFromTimeString($endTime),
                    'capacity' => min(12, $rooms[$roomIndex]->capacity),
                    'status' => LessonStatus::Scheduled,
                    'approval_status' => ScheduleApprovalStatus::Approved->value,
                    'submitted_by' => $deanBscs->id,
                    'reviewed_by' => $administrator->id,
                    'reviewed_at' => now(),
                ]);
            }
        }

        $upcomingLessons = collect($scheduledLessons)
            ->filter(fn (Lesson $lesson) => $lesson->starts_at->isFuture())
            ->values();

        foreach ($upcomingLessons->take(6) as $index => $lesson) {
            $bookingManager->book($lesson, $students[$index % $students->count()]);
        }

        if ($upcomingLessons->count() > 1) {
            Booking::create([
                'lesson_id' => $upcomingLessons[0]->id,
                'user_id' => $registrar->id,
                'status' => BookingStatus::Cancelled,
            ]);
        }

        $pastLesson = $scheduler->create([
            'course_id' => $courses[0]->id,
            'instructor_id' => $facultyOne->id,
            'room_id' => $rooms[0]->id,
            'title' => 'Past review session',
            'starts_at' => now()->subDays(3)->setTime(10, 0),
            'ends_at' => now()->subDays(3)->setTime(11, 30),
            'capacity' => 12,
            'status' => LessonStatus::Completed,
            'approval_status' => ScheduleApprovalStatus::Approved->value,
            'submitted_by' => $deanBscs->id,
            'reviewed_by' => $administrator->id,
            'reviewed_at' => now(),
        ]);

        Booking::create([
            'lesson_id' => $pastLesson->id,
            'user_id' => $deanBscs->id,
            'status' => BookingStatus::Confirmed,
        ]);
    }
}
