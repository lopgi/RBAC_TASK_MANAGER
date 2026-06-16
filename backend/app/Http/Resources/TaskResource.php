<?php

namespace App\Http\Resources;

use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Task */
class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'priority' => $this->priority,
            'status' => $this->status,
            'deadline' => $this->deadline,
            'estimated_hours' => $this->estimated_hours,
            'is_overdue' => $this->isOverdue(),
            'completed_at' => $this->completed_at,
            'project_id' => $this->project_id,
            'project' => new ProjectResource($this->whenLoaded('project')),
            'creator' => new UserResource($this->whenLoaded('creator')),
            'assignee' => new UserResource($this->whenLoaded('activeAssignment', fn () => $this->activeAssignment?->user)),
            'assignments' => TaskAssignmentResource::collection($this->whenLoaded('assignments')),
            'work_logs_count' => $this->whenCounted('workLogs'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
