<?php

namespace App\Console\Commands;

use App\Enums\TaskStatus;
use App\Models\Task;
use App\Services\NotificationService;
use Illuminate\Console\Command;

/**
 * Emails employees a reminder as each deadline threshold approaches
 * (48h / 24h / 12h / 1h). Designed to run hourly. Windows are non-overlapping
 * so a task receives each reminder exactly once as time passes, and
 * NotificationService::sendOnce guards against duplicate sends across runs.
 */
class SendDeadlineReminders extends Command
{
    protected $signature = 'tasks:send-deadline-reminders';

    protected $description = 'Email deadline reminders to assignees at 48h/24h/12h/1h thresholds';

    /** [type suffix => [lower bound hours, upper bound hours]] */
    private const THRESHOLDS = [
        '48h' => [24, 48],
        '24h' => [12, 24],
        '12h' => [1, 12],
        '1h' => [0, 1],
    ];

    public function handle(NotificationService $notifications): int
    {
        $sent = 0;

        foreach (self::THRESHOLDS as $suffix => [$lower, $upper]) {
            $tasks = Task::query()
                ->with(['activeAssignment.user', 'project.manager'])
                ->where('status', '!=', TaskStatus::Completed->value)
                ->whereNotNull('deadline')
                ->where('deadline', '>', now()->addHours($lower))
                ->where('deadline', '<=', now()->addHours($upper))
                ->get();

            foreach ($tasks as $task) {
                $employee = $task->activeAssignment?->user;
                if (! $employee) {
                    continue;
                }

                $hoursLabel = str_replace('h', '', $suffix);
                $result = $notifications->sendOnce(
                    $employee,
                    "deadline_{$suffix}",
                    "Task due in ~{$hoursLabel}h",
                    "Your task \"{$task->title}\" is due on {$task->deadline->format('D, d M Y H:i')}.",
                    $task,
                    email: true,
                );

                if ($result) {
                    $sent++;
                }

                // Give the PM a single heads-up at the 24h mark.
                if ($suffix === '24h' && ($manager = $task->project->manager)) {
                    $notifications->sendOnce(
                        $manager,
                        'upcoming_manager',
                        'Upcoming task deadline',
                        "\"{$task->title}\" assigned to {$employee->name} is due on {$task->deadline->format('D, d M Y H:i')}.",
                        $task,
                        email: true,
                    );
                }
            }
        }

        $this->info("Deadline reminders processed. {$sent} new reminder(s) sent.");

        return self::SUCCESS;
    }
}
