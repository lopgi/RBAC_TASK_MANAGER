<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\TaskAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_returns_global_totals(): void
    {
        $pm = $this->projectManager();
        Project::factory()->count(2)->create(['manager_id' => $pm->id]);

        Sanctum::actingAs($this->admin());

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.role', 'admin')
            ->assertJsonStructure(['data' => ['totals' => ['projects', 'tasks', 'active_employees', 'overdue_tasks', 'completed_tasks']]]);
    }

    public function test_employee_dashboard_is_scoped_to_their_assignments(): void
    {
        $pm = $this->projectManager();
        $employee = $this->employee();
        $project = Project::factory()->create(['manager_id' => $pm->id]);
        $task = Task::factory()->create(['project_id' => $project->id, 'status' => 'todo']);
        TaskAssignment::create([
            'task_id' => $task->id, 'user_id' => $employee->id, 'assigned_by' => $pm->id,
            'is_active' => true, 'assigned_at' => now(),
        ]);

        Sanctum::actingAs($employee);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.role', 'employee')
            ->assertJsonPath('data.totals.assigned_tasks', 1);
    }
}
