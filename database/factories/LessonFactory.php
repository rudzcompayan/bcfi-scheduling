<?php

namespace Database\Factories;

use App\LessonStatus;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Lesson>
 */
class LessonFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startsAt = now()
            ->addDays(fake()->numberBetween(1, 21))
            ->setTime(fake()->numberBetween(8, 16), fake()->randomElement([0, 30]));

        return [
            'course_id' => Course::factory(),
            'instructor_id' => User::factory()->faculty(),
            'room_id' => Room::factory(),
            'title' => fake()->sentence(3),
            'description' => fake()->optional()->sentence(),
            'starts_at' => $startsAt,
            'ends_at' => $startsAt->copy()->addMinutes(60),
            'capacity' => 20,
            'status' => LessonStatus::Scheduled,
        ];
    }

    /**
     * Indicate that the lesson has been cancelled.
     */
    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => LessonStatus::Cancelled,
        ]);
    }
}
