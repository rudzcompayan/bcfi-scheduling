<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Course>
 */
class CourseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->lexify('???')).'-'.fake()->numberBetween(100, 499),
            'title' => fake()->sentence(3),
            'description' => fake()->optional()->paragraph(),
            'instructor_id' => User::factory()->faculty(),
            'is_active' => true,
        ];
    }
}
