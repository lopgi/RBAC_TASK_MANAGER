<?php

namespace Tests\Unit;

use App\Models\Project;
use App\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectProgressTest extends TestCase
{
    use RefreshDatabase;

    public function test_progress_is_zero_when_there_are_no_tasks(): void
    {
        $project = Project::factory()->create(['manager_id' => $this->projectManager()->id]);

        $this->assertSame(0.0, $project->progress);
    }

    public function test_progress_reflects_completed_ratio(): void
    {
        $project = Project::factory()->create(['manager_id' => $this->projectManager()->id]);

        Task::factory()->count(3)->create(['project_id' => $project->id, 'status' => 'completed']);
        Task::factory()->count(1)->create(['project_id' => $project->id, 'status' => 'todo']);

        // 3 of 4 completed -> 75%
        $this->assertEquals(75.0, $project->progress);
    }

    public function test_overdue_detection(): void
    {
        $project = Project::factory()->create(['manager_id' => $this->projectManager()->id]);

        $overdue = Task::factory()->create(['project_id' => $project->id, 'status' => 'in_progress', 'deadline' => now()->subDay()]);
        $completed = Task::factory()->create(['project_id' => $project->id, 'status' => 'completed', 'deadline' => now()->subDay()]);

        $this->assertTrue($overdue->isOverdue());
        $this->assertFalse($completed->isOverdue());
    }
}
