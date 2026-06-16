<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\User;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;

/**
 * Reports for Admins and Project Managers. PMs may only report on their own
 * projects and the employees working within them.
 */
class ReportController extends Controller
{
    public function __construct(private readonly ReportService $reports) {}

    public function project(Project $project): JsonResponse
    {
        $this->authorize('view', $project);

        return response()->json(['data' => $this->reports->project($project)]);
    }

    public function employee(User $user): JsonResponse
    {
        abort_unless($user->isEmployee(), 422, 'Reports are only available for employees.');

        $actor = request()->user();

        // PMs may only report on employees who have a task in one of their projects.
        if ($actor->isProjectManager()) {
            $sharesProject = $user->taskAssignments()
                ->whereHas('task.project', fn ($q) => $q->where('manager_id', $actor->id))
                ->exists();

            abort_unless($sharesProject, 403, 'This employee is not in any of your projects.');
        }

        return response()->json(['data' => $this->reports->employee($user)]);
    }
}
