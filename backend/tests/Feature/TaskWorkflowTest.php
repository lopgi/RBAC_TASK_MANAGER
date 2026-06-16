<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\TaskAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_manager_can_create_and_assign_a_task_in_their_project(): void
    {
        $pm = $this->projectManager();
        $employee = $this->employee();
        $project = Project::factory()->create(['manager_id' => $pm->id]);

        Sanctum::actingAs($pm);

        $response = $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Build feature',
            'priority' => 'high',
            'assignee_id' => $employee->id,
        ])->assertCreated();

        $taskId = $response->json('data.id');
        $this->assertDatabaseHas('task_assignments', [
            'task_id' => $taskId,
            'user_id' => $employee->id,
            'is_active' => true,
        ]);
    }

    public function test_manager_cannot_create_task_in_another_managers_project(): void
    {
        $pm = $this->projectManager();
        $otherPm = $this->projectManager();
        $project = Project::factory()->create(['manager_id' => $otherPm->id]);

        Sanctum::actingAs($pm);

        $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Sneaky',
        ])->assertForbidden();
    }

    public function test_employee_cannot_create_tasks(): void
    {
        $pm = $this->projectManager();
        $project = Project::factory()->create(['manager_id' => $pm->id]);

        Sanctum::actingAs($this->employee());

        $this->postJson('/api/tasks', ['project_id' => $project->id, 'title' => 'No'])
            ->assertForbidden();
    }

    public function test_reassignment_keeps_history_and_flips_active_flag(): void
    {
        $pm = $this->projectManager();
        $first = $this->employee();
        $second = $this->employee();
        $project = Project::factory()->create(['manager_id' => $pm->id]);
        $task = Task::factory()->create(['project_id' => $project->id, 'created_by' => $pm->id]);
        TaskAssignment::create([
            'task_id' => $task->id, 'user_id' => $first->id, 'assigned_by' => $pm->id,
            'is_active' => true, 'assigned_at' => now(),
        ]);

        Sanctum::actingAs($pm);
        $this->postJson("/api/tasks/{$task->id}/assign", ['assignee_id' => $second->id])->assertOk();

        $this->assertDatabaseHas('task_assignments', ['task_id' => $task->id, 'user_id' => $first->id, 'is_active' => false]);
        $this->assertDatabaseHas('task_assignments', ['task_id' => $task->id, 'user_id' => $second->id, 'is_active' => true]);
        $this->assertEquals(2, $task->assignments()->count());
    }

    public function test_assigned_employee_can_change_status_but_others_cannot(): void
    {
        $pm = $this->projectManager();
        $assignee = $this->employee();
        $stranger = $this->employee();
        $project = Project::factory()->create(['manager_id' => $pm->id]);
        $task = Task::factory()->create(['project_id' => $project->id, 'status' => 'todo']);
        TaskAssignment::create([
            'task_id' => $task->id, 'user_id' => $assignee->id, 'assigned_by' => $pm->id,
            'is_active' => true, 'assigned_at' => now(),
        ]);

        Sanctum::actingAs($stranger);
        $this->patchJson("/api/tasks/{$task->id}/status", ['status' => 'in_progress'])->assertForbidden();

        Sanctum::actingAs($assignee);
        $this->patchJson("/api/tasks/{$task->id}/status", ['status' => 'completed'])->assertOk();

        $this->assertNotNull($task->fresh()->completed_at);
    }

    public function test_employee_only_sees_assigned_tasks(): void
    {
        $pm = $this->projectManager();
        $me = $this->employee();
        $other = $this->employee();
        $project = Project::factory()->create(['manager_id' => $pm->id]);

        $mine = Task::factory()->create(['project_id' => $project->id]);
        $theirs = Task::factory()->create(['project_id' => $project->id]);
        TaskAssignment::create(['task_id' => $mine->id, 'user_id' => $me->id, 'assigned_by' => $pm->id, 'is_active' => true, 'assigned_at' => now()]);
        TaskAssignment::create(['task_id' => $theirs->id, 'user_id' => $other->id, 'assigned_by' => $pm->id, 'is_active' => true, 'assigned_at' => now()]);

        Sanctum::actingAs($me);
        $this->getJson('/api/tasks')->assertOk()->assertJsonCount(1, 'data');
    }
}
