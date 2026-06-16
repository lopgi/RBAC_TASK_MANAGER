<?php

namespace App\Console\Commands;

use App\Models\Task;
use App\Services\NotificationService;
use Illuminate\Console\Command;

/**
 * Emails separate overdue alerts to the assigned employee and the project
 * manager once a task's deadline passes. Runs hourly; sendOnce ensures each
 * recipient is alerted only once per task.
 */
class SendOverdueAlerts extends Command
{
    protected $signature = 'tasks:send-overdue-alerts';

    protected $description = 'Email overdue alerts to employees and their project managers';

    public function handle(NotificationService $notifications): int
    {
        $tasks = Task::query()
            ->with(['activeAssignment.user', 'project.manager'])
            ->overdue()
            ->get();

        $sent = 0;

        foreach ($tasks as $task) {
            $employee = $task->activeAssignment?->user;
            $manager = $task->project->manager;
            $due = $task->deadline->format('D, d M Y H:i');

            if ($employee) {
                $result = $notifications->sendOnce(
                    $employee,
                    'overdue_employee',
                    'Task overdue',
                    "Your task \"{$task->title}\" was due on {$due} and is now overdue.",
                    $task,
                    email: true,
                );
                $sent += $result ? 1 : 0;
            }

            if ($manager) {
                $assigneeName = $employee?->name ?? 'Unassigned';
                $result = $notifications->sendOnce(
                    $manager,
                    'overdue_manager',
                    'Task overdue in your project',
                    "\"{$task->title}\" ({$assigneeName}) was due on {$due} and is now overdue.",
                    $task,
                    email: true,
                );
                $sent += $result ? 1 : 0;
            }
        }

        $this->info("Overdue alerts processed. {$sent} new alert(s) sent.");

        return self::SUCCESS;
    }
}
