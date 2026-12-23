<?php

namespace Database\Factories;

use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Room>
 */
class RoomFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->bothify('Room ###'),
            'building' => fake()->randomElement(['Main Hall', 'Science Wing', 'Arts Center']),
            'capacity' => fake()->randomElement([12, 18, 24, 30]),
            'is_active' => true,
        ];
    }

    /**
     * Indicate that the room is unavailable for scheduling.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }
}
