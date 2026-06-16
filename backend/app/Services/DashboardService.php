<?php

namespace App\Services;

use App\Enums\RoleSlug;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Models\WorkLog;
use Illuminate\Support\Facades\DB;

/**
 * Builds the role-specific dashboard payloads. Each method returns a plain
 * array shaped for the corresponding role's dashboard widgets.
 */
class DashboardService
{
    public function forUser(User $user): array
    {
        return match (true) {
            $user->isAdmin() => $this->admin(),
            $user->isProjectManager() => $this->manager($user),
            default => $this->employee($user),
        };
    }

    private function admin(): array
    {
        return [
            'role' => 'admin',
            'totals' => [
                'projects' => Project::count(),
                'tasks' => Task::count(),
                'active_employees' => User::whereHas('role', fn ($q) => $q->where('slug', RoleSlug::Employee->value))
                    ->where('is_active', true)->count(),
                'overdue_tasks' => Task::overdue()->count(),
                'completed_tasks' => Task::where('status', TaskStatus::Completed->value)->count(),
            ],
            'tasks_by_status' => $this->countByStatus(Task::query()),
            'projects_by_status' => Project::query()
                ->select('status', DB::raw('count(*) as total'))
                ->groupBy('status')->pluck('total', 'status'),
            'progress_overview' => $this->progressOverview(Task::query()),
        ];
    }

    private function manager(User $user): array
    {
        $projectIds = Project::managedBy($user->id)->pluck('id');
        $tasks = Task::whereIn('project_id', $projectIds);

        return [
            'role' => 'project_manager',
            'totals' => [
                'managed_projects' => $projectIds->count(),
                'active_tasks' => (clone $tasks)->where('status', '!=', TaskStatus::Completed->value)->count(),
                'overdue_tasks' => (clone $tasks)->overdue()->count(),
                'completed_tasks' => (clone $tasks)->where('status', TaskStatus::Completed->value)->count(),
            ],
            'tasks_by_status' => $this->countByStatus(clone $tasks),
            'upcoming_deadlines' => Task::whereIn('project_id', $projectIds)
                ->whereNotNull('deadline')
                ->whereBetween('deadline', [now(), now()->addDays(7)])
                ->where('status', '!=', TaskStatus::Completed->value)
                ->with('activeAssignment.user:id,name')
                ->orderBy('deadline')
                ->limit(10)
                ->get(['id', 'title', 'deadline', 'priority', 'status', 'project_id']),
            'employee_productivity' => $this->employeeProductivity($projectIds),
        ];
    }

    private function employee(User $user): array
    {
        $assigned = Task::assignedTo($user->id);

        return [
            'role' => 'employee',
            'totals' => [
                'assigned_tasks' => (clone $assigned)->count(),
                'due_soon' => (clone $assigned)
                    ->whereNotNull('deadline')
                    ->whereBetween('deadline', [now(), now()->addHours(48)])
                    ->where('status', '!=', TaskStatus::Completed->value)
                    ->count(),
                'completed_tasks' => (clone $assigned)->where('status', TaskStatus::Completed->value)->count(),
                'hours_logged' => (float) WorkLog::where('user_id', $user->id)->sum('hours_worked'),
            ],
            'tasks_by_status' => $this->countByStatus(clone $assigned),
            'tasks_due_soon' => (clone $assigned)
                ->whereNotNull('deadline')
                ->whereBetween('deadline', [now(), now()->addHours(48)])
                ->where('status', '!=', TaskStatus::Completed->value)
                ->orderBy('deadline')
                ->get(['id', 'title', 'deadline', 'priority', 'status', 'project_id']),
            'recent_logs' => WorkLog::where('user_id', $user->id)
                ->with('task:id,title')
                ->orderByDesc('logged_at')
                ->limit(5)
                ->get(['id', 'task_id', 'description', 'hours_worked', 'logged_at']),
        ];
    }

    // ------------------------------------------------------------------

    private function countByStatus($query)
    {
        return $query->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');
    }

    private function progressOverview($query): array
    {
        $total = (clone $query)->count();
        $completed = (clone $query)->where('status', TaskStatus::Completed->value)->count();

        return [
            'total' => $total,
            'completed' => $completed,
            'completion_rate' => $total ? round(($completed / $total) * 100, 2) : 0.0,
        ];
    }

    private function employeeProductivity($projectIds)
    {
        return User::whereHas('taskAssignments.task', fn ($q) => $q->whereIn('project_id', $projectIds))
            ->withCount([
                'assignedTasks as assigned_count' => fn ($q) => $q->whereIn('project_id', $projectIds),
                'assignedTasks as completed_count' => fn ($q) => $q->whereIn('project_id', $projectIds)
                    ->where('status', TaskStatus::Completed->value),
            ])
            ->get(['users.id', 'users.name'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'assigned' => $u->assigned_count,
                'completed' => $u->completed_count,
                'hours_logged' => (float) WorkLog::where('user_id', $u->id)
                    ->whereHas('task', fn ($q) => $q->whereIn('project_id', $projectIds))
                    ->sum('hours_worked'),
            ]);
    }
}
