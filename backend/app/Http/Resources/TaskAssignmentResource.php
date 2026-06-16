<?php

namespace App\Http\Resources;

use App\Models\TaskAssignment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin TaskAssignment */
class TaskAssignmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'task_id' => $this->task_id,
            'user' => new UserResource($this->whenLoaded('user')),
            'user_id' => $this->user_id,
            'assigner' => new UserResource($this->whenLoaded('assigner')),
            'is_active' => $this->is_active,
            'assigned_at' => $this->assigned_at,
            'unassigned_at' => $this->unassigned_at,
        ];
    }
}
