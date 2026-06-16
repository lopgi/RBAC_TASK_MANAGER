<?php

namespace App\Services;

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Models\WorkLog;
use Illuminate\Support\Facades\DB;

/**
 * Generates the project- and employee-level reports for Admins and PMs.
 */
class ReportService
{
    /** Per-project completion report. */
    public function project(Project $project): array
    {
        $tasks = $project->tasks();
        $total = (clone $tasks)->count();
        $completed = (clone $tasks)->where('status', TaskStatus::Completed->value)->count();
        $pending = $total - $completed;

        return [
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'status' => $project->status,
                'manager' => $project->manager?->only(['id', 'name']),
            ],
            'total_tasks' => $total,
            'completed_tasks' => $completed,
            'pending_tasks' => $pending,
            'overdue_tasks' => (clone $tasks)->overdue()->count(),
            'completion_percentage' => $total ? round(($completed / $total) * 100, 2) : 0.0,
            'tasks_by_status' => (clone $tasks)
                ->select('status', DB::raw('count(*) as total'))
                ->groupBy('status')->pluck('total', 'status'),
            'total_hours_logged' => (float) WorkLog::whereHas('task', fn ($q) => $q->where('project_id', $project->id))
                ->sum('hours_worked'),
        ];
    }

    /** Per-employee productivity report. */
    public function employee(User $employee): array
    {
        $assigned = Task::assignedTo($employee->id);
        $total = (clone $assigned)->count();
        $completed = (clone $assigned)->where('status', TaskStatus::Completed->value)->count();

        // Average completion time (hours) across completed, assigned tasks.
        $avgHours = (clone $assigned)
            ->whereNotNull('completed_at')
            ->get(['created_at', 'completed_at'])
            ->map(fn (Task $t) => $t->created_at->diffInHours($t->completed_at))
            ->avg();

        return [
            'employee' => $employee->only(['id', 'name', 'email']),
            'assigned_tasks' => $total,
            'completed_tasks' => $completed,
            'pending_tasks' => $total - $completed,
            'overdue_tasks' => (clone $assigned)->overdue()->count(),
            'completion_percentage' => $total ? round(($completed / $total) * 100, 2) : 0.0,
            'avg_completion_hours' => $avgHours ? round($avgHours, 1) : null,
            'total_hours_logged' => (float) WorkLog::where('user_id', $employee->id)->sum('hours_worked'),
        ];
    }
}
