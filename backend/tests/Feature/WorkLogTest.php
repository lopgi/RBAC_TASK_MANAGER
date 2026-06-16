<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\TaskAssignment;
use App\Models\WorkLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class WorkLogTest extends TestCase
{
    use RefreshDatabase;

    private function assignedTask(): array
    {
        $pm = $this->projectManager();
        $employee = $this->employee();
        $project = Project::factory()->create(['manager_id' => $pm->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);
        TaskAssignment::create([
            'task_id' => $task->id, 'user_id' => $employee->id, 'assigned_by' => $pm->id,
            'is_active' => true, 'assigned_at' => now(),
        ]);

        return [$pm, $employee, $task];
    }

    public function test_assigned_employee_can_submit_a_work_log_with_attachment(): void
    {
        Storage::fake('public');
        [, $employee, $task] = $this->assignedTask();

        Sanctum::actingAs($employee);

        $this->postJson("/api/tasks/{$task->id}/work-logs", [
            'description' => 'Implemented the parser',
            'hours_worked' => 4.5,
            'attachment' => UploadedFile::fake()->create('report.pdf', 100, 'application/pdf'),
        ])->assertCreated();

        $log = WorkLog::first();
        $this->assertEquals($employee->id, $log->user_id);
        Storage::disk('public')->assertExists($log->attachment_path);
    }

    public function test_non_assigned_employee_cannot_submit_a_work_log(): void
    {
        [, , $task] = $this->assignedTask();
        $stranger = $this->employee();

        Sanctum::actingAs($stranger);

        $this->postJson("/api/tasks/{$task->id}/work-logs", [
            'description' => 'Not mine', 'hours_worked' => 1,
        ])->assertForbidden();
    }

    public function test_manager_can_reply_to_a_work_log_and_thread_is_stored(): void
    {
        [$pm, $employee, $task] = $this->assignedTask();
        $log = WorkLog::create([
            'task_id' => $task->id, 'user_id' => $employee->id,
            'description' => 'Done', 'hours_worked' => 2, 'logged_at' => now(),
        ]);

        Sanctum::actingAs($pm);
        $this->postJson("/api/work-logs/{$log->id}/replies", ['message' => 'Great job'])
            ->assertCreated();

        $this->assertDatabaseHas('log_replies', [
            'work_log_id' => $log->id, 'user_id' => $pm->id, 'message' => 'Great job',
        ]);
    }

    public function test_unrelated_manager_cannot_view_work_log(): void
    {
        [, $employee, $task] = $this->assignedTask();
        $otherPm = $this->projectManager();
        $log = WorkLog::create([
            'task_id' => $task->id, 'user_id' => $employee->id,
            'description' => 'Done', 'hours_worked' => 2, 'logged_at' => now(),
        ]);

        Sanctum::actingAs($otherPm);
        $this->getJson("/api/work-logs/{$log->id}")->assertForbidden();
    }
}
