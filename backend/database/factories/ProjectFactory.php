<?php

namespace Database\Factories;

use App\Enums\ProjectStatus;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    public function definition(): array
    {
        $start = fake()->dateTimeBetween('-2 months', '+1 month');
        $end = (clone $start)->modify('+'.fake()->numberBetween(30, 120).' days');

        return [
            'name' => ucfirst(fake()->words(3, true)),
            'description' => fake()->paragraph(),
            'start_date' => $start,
            'end_date' => $end,
            'status' => fake()->randomElement(ProjectStatus::values()),
        ];
    }
}
