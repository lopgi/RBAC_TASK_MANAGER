<?php

namespace Tests\Feature;

use App\Mail\TaskNotificationMail;
use App\Models\Notification;
use App\Models\Project;
use App\Models\Task;
use App\Models\TaskAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class DeadlineSchedulerTest extends TestCase
{
    use RefreshDatabase;

    private function taskDueIn(string $modifier, string $status = 'in_progress'): array
    {
        $pm = $this->projectManager();
        $employee = $this->employee();
        $project = Project::factory()->create(['manager_id' => $pm->id]);
        $task = Task::factory()->create([
            'project_id' => $project->id,
            'status' => $status,
            'deadline' => now()->modify($modifier),
        ]);
        TaskAssignment::create([
            'task_id' => $task->id, 'user_id' => $employee->id, 'assigned_by' => $pm->id,
            'is_active' => true, 'assigned_at' => now(),
        ]);

        return [$employee, $task];
    }

    public function test_deadline_reminder_emails_the_assignee_within_the_window(): void
    {
        Mail::fake();
        [$employee] = $this->taskDueIn('+30 minutes'); // falls in the 1h window

        $this->artisan('tasks:send-deadline-reminders')->assertSuccessful();

        Mail::assertSent(TaskNotificationMail::class, fn ($m) => $m->hasTo($employee->email));
        $this->assertDatabaseHas('notifications', [
            'user_id' => $employee->id, 'type' => 'deadline_1h',
        ]);
    }

    public function test_deadline_reminder_is_not_sent_twice(): void
    {
        Mail::fake();
        $this->taskDueIn('+30 minutes');

        $this->artisan('tasks:send-deadline-reminders');
        $this->artisan('tasks:send-deadline-reminders'); // second run should dedupe

        $this->assertEquals(1, Notification::where('type', 'deadline_1h')->count());
    }

    public function test_overdue_alert_emails_both_employee_and_manager(): void
    {
        Mail::fake();
        [$employee] = $this->taskDueIn('-2 hours');

        $this->artisan('tasks:send-overdue-alerts')->assertSuccessful();

        $this->assertDatabaseHas('notifications', ['user_id' => $employee->id, 'type' => 'overdue_employee']);
        $this->assertDatabaseHas('notifications', ['type' => 'overdue_manager']);
        Mail::assertSent(TaskNotificationMail::class);
    }

    public function test_completed_tasks_do_not_trigger_overdue_alerts(): void
    {
        Mail::fake();
        $this->taskDueIn('-2 hours', status: 'completed');

        $this->artisan('tasks:send-overdue-alerts');

        $this->assertDatabaseCount('notifications', 0);
    }
}
