<?php

namespace Database\Factories;

use App\Models\WorkLog;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WorkLog>
 */
class WorkLogFactory extends Factory
{
    public function definition(): array
    {
        return [
            'description' => fake()->sentence(12),
            'hours_worked' => fake()->randomFloat(1, 0.5, 8),
            'logged_at' => fake()->dateTimeBetween('-10 days', 'now'),
        ];
    }
}
