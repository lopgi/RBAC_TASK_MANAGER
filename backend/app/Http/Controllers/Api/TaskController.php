<?php

namespace App\Http\Controllers\Api;

use App\Enums\TaskStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Task\AssignTaskRequest;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Requests\Task\UpdateTaskStatusRequest;
use App\Http\Resources\AuditLogResource;
use App\Http\Resources\TaskResource;
use App\Models\AuditLog;
use App\Models\Project;
use App\Models\Task;
use App\Models\TaskAssignment;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly NotificationService $notifications,
    ) {}

    /**
     * List tasks scoped to the caller's role.
     * Filters: status, priority, assignee_id, project_id, deadline_from,
     * deadline_to, overdue (bool), q (title search).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Task::class);

        $user = $request->user();

        $query = Task::query()
            ->with(['project', 'creator', 'activeAssignment.user.role'])
            ->withCount('workLogs');

        // ---- Role scoping --------------------------------------------------
        if ($user->isProjectManager()) {
            $query->whereHas('project', fn ($q) => $q->where('manager_id', $user->id));
        } elseif ($user->isEmployee()) {
            $query->assignedTo($user->id);
        }

        // ---- Filters -------------------------------------------------------
        $query
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('priority'), fn ($q) => $q->where('priority', $request->string('priority')))
            ->when($request->filled('project_id'), fn ($q) => $q->where('project_id', $request->integer('project_id')))
            ->when($request->filled('assignee_id'), fn ($q) => $q->assignedTo($request->integer('assignee_id')))
            ->when($request->filled('deadline_from'), fn ($q) => $q->where('deadline', '>=', $request->date('deadline_from')))
            ->when($request->filled('deadline_to'), fn ($q) => $q->where('deadline', '<=', $request->date('deadline_to')))
            ->when($request->boolean('overdue'), fn ($q) => $q->overdue())
            ->when($request->filled('q'), fn ($q) => $q->where('title', 'like', '%'.$request->string('q').'%'));

        $tasks = $query
            ->orderByRaw('deadline IS NULL, deadline asc')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return TaskResource::collection($tasks);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $this->authorize('create', Task::class);

        $project = Project::findOrFail($request->integer('project_id'));
        $this->ensureManagesProject($request->user(), $project);

        $task = DB::transaction(function () use ($request, $project) {
            $task = Task::create([
                'project_id' => $project->id,
                'title' => $request->input('title'),
                'description' => $request->input('description'),
                'priority' => $request->input('priority', 'medium'),
                'status' => $request->input('status', TaskStatus::Todo->value),
                'deadline' => $request->input('deadline'),
                'estimated_hours' => $request->input('estimated_hours'),
                'created_by' => $request->user()->id,
            ]);

            $this->audit->log('created', $task, newValues: $task->only([
                'title', 'priority', 'status', 'deadline', 'project_id',
            ]), description: "Created task \"{$task->title}\"");

            if ($request->filled('assignee_id')) {
                $this->assignEmployee($task, User::findOrFail($request->integer('assignee_id')), $request->user());
            }

            return $task;
        });

        return (new TaskResource($task->load(['project', 'creator', 'activeAssignment.user.role'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Task $task): TaskResource
    {
        $this->authorize('view', $task);

        return new TaskResource(
            $task->load(['project.manager', 'creator', 'activeAssignment.user.role', 'assignments.user', 'assignments.assigner'])
                ->loadCount('workLogs')
        );
    }

    public function update(UpdateTaskRequest $request, Task $task): TaskResource
    {
        $this->authorize('update', $task);

        $before = $task->only(['title', 'description', 'priority', 'status', 'deadline', 'estimated_hours']);

        $data = $request->validated();
        $this->applyStatusSideEffects($task, $data);
        $task->update($data);

        $this->audit->log('updated', $task,
            oldValues: $before,
            newValues: $task->only(['title', 'description', 'priority', 'status', 'deadline', 'estimated_hours']),
            description: "Updated task \"{$task->title}\"",
        );

        return new TaskResource($task->load(['project', 'creator', 'activeAssignment.user.role']));
    }

    /** Dedicated status-change endpoint (assignees may use this). */
    public function updateStatus(UpdateTaskStatusRequest $request, Task $task): TaskResource
    {
        $this->authorize('updateStatus', $task);

        $oldStatus = $task->status->value;
        $data = ['status' => $request->input('status')];
        $this->applyStatusSideEffects($task, $data);
        $task->update($data);

        $this->audit->log('status_changed', $task,
            oldValues: ['status' => $oldStatus],
            newValues: ['status' => $task->status->value],
            description: "Status: {$oldStatus} → {$task->status->value}",
        );

        // Notify the project manager of the change (in-app feed).
        $manager = $task->project->manager;
        if ($manager && $manager->id !== $request->user()->id) {
            $this->notifications->send(
                $manager,
                'status_change',
                'Task status updated',
                "\"{$task->title}\" moved to ".str_replace('_', ' ', $task->status->value),
                $task,
            );
        }

        return new TaskResource($task->load(['project', 'creator', 'activeAssignment.user.role']));
    }

    public function assign(AssignTaskRequest $request, Task $task): TaskResource
    {
        $this->authorize('assign', $task);

        $employee = User::findOrFail($request->integer('assignee_id'));

        DB::transaction(fn () => $this->assignEmployee($task, $employee, $request->user()));

        return new TaskResource($task->load(['project', 'creator', 'activeAssignment.user.role']));
    }

    public function destroy(Task $task): JsonResponse
    {
        $this->authorize('delete', $task);

        $this->audit->log('deleted', $task, description: "Deleted task \"{$task->title}\"");
        $task->delete();

        return response()->json(['message' => 'Task deleted successfully.']);
    }

    /** Task history/timeline, sourced from the audit trail. */
    public function timeline(Task $task): AnonymousResourceCollection
    {
        $this->authorize('view', $task);

        $events = AuditLog::with('user.role')
            ->where('entity_type', 'Task')
            ->where('entity_id', $task->id)
            ->orderByDesc('created_at')
            ->paginate(30);

        return AuditLogResource::collection($events);
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    /** Re-point a task's active assignment to a new employee, keeping history. */
    private function assignEmployee(Task $task, User $employee, User $actor): void
    {
        // Deactivate any current active assignment (preserves the history row).
        $task->assignments()
            ->where('is_active', true)
            ->update(['is_active' => false, 'unassigned_at' => now()]);

        TaskAssignment::create([
            'task_id' => $task->id,
            'user_id' => $employee->id,
            'assigned_by' => $actor->id,
            'is_active' => true,
            'assigned_at' => now(),
        ]);

        $this->audit->log('assigned', $task,
            newValues: ['assignee_id' => $employee->id],
            description: "Assigned to {$employee->name}",
        );

        $this->notifications->send(
            $employee,
            'task_assigned',
            'New task assigned',
            "You have been assigned to \"{$task->title}\".",
            $task,
            email: true,
        );
    }

    /** Stamp/clear completed_at when status transitions to/from completed. */
    private function applyStatusSideEffects(Task $task, array &$data): void
    {
        if (! array_key_exists('status', $data)) {
            return;
        }

        if ($data['status'] === TaskStatus::Completed->value) {
            $data['completed_at'] = $task->completed_at ?? now();
        } else {
            $data['completed_at'] = null;
        }
    }

    /** PMs may only act within their own projects; admins bypass. */
    private function ensureManagesProject(User $user, Project $project): void
    {
        abort_if(
            ! $user->isAdmin() && $project->manager_id !== $user->id,
            403,
            'You do not manage this project.'
        );
    }
}
