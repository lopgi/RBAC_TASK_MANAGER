<?php

namespace App\Http\Controllers\Api;

use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    public function __construct(private readonly AuditLogger $audit) {}

    /**
     * List projects, scoped to the caller's role and filterable.
     * Filters: status, manager_id, start_date / end_date (range), q (name search).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Project::class);

        $user = $request->user();

        $query = Project::query()
            ->with(['manager.role', 'creator'])
            ->withCount('tasks');

        // ---- Role scoping --------------------------------------------------
        if ($user->isProjectManager()) {
            $query->managedBy($user->id);
        } elseif ($user->isEmployee()) {
            $query->whereHas('tasks.activeAssignment', fn ($q) => $q->where('user_id', $user->id));
        }

        // ---- Filters -------------------------------------------------------
        $query
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('manager_id'), fn ($q) => $q->where('manager_id', $request->integer('manager_id')))
            ->when($request->filled('start_date'), fn ($q) => $q->whereDate('start_date', '>=', $request->date('start_date')))
            ->when($request->filled('end_date'), fn ($q) => $q->whereDate('end_date', '<=', $request->date('end_date')))
            ->when($request->filled('q'), fn ($q) => $q->where('name', 'like', '%'.$request->string('q').'%'));

        $projects = $query
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return ProjectResource::collection($projects);
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $this->authorize('create', Project::class);

        $project = Project::create([
            ...$request->validated(),
            'status' => $request->input('status', ProjectStatus::Planning->value),
            'created_by' => $request->user()->id,
        ]);

        $this->audit->log('created', $project, newValues: $project->only([
            'name', 'status', 'manager_id', 'start_date', 'end_date',
        ]), description: "Created project \"{$project->name}\"");

        return (new ProjectResource($project->load(['manager.role', 'creator'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Project $project): ProjectResource
    {
        $this->authorize('view', $project);

        return new ProjectResource(
            $project->load(['manager.role', 'creator'])->loadCount('tasks')
        );
    }

    public function update(UpdateProjectRequest $request, Project $project): ProjectResource
    {
        $this->authorize('update', $project);

        $before = $project->only(['name', 'description', 'status', 'manager_id', 'start_date', 'end_date']);

        $project->update($request->validated());

        $this->audit->log('updated', $project,
            oldValues: $before,
            newValues: $project->only(['name', 'description', 'status', 'manager_id', 'start_date', 'end_date']),
            description: "Updated project \"{$project->name}\"",
        );

        return new ProjectResource($project->load(['manager.role', 'creator']));
    }

    /** Archive a project (soft state change, not deletion). */
    public function archive(Project $project): ProjectResource
    {
        $this->authorize('archive', $project);

        $project->update(['status' => ProjectStatus::Archived->value]);

        $this->audit->log('archived', $project, description: "Archived project \"{$project->name}\"");

        return new ProjectResource($project->load(['manager.role', 'creator']));
    }

    public function destroy(Project $project): JsonResponse
    {
        $this->authorize('delete', $project);

        $this->audit->log('deleted', $project, description: "Deleted project \"{$project->name}\"");

        $project->delete(); // soft delete

        return response()->json(['message' => 'Project deleted successfully.']);
    }
}
