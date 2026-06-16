<?php

namespace App\Http\Resources;

use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Project */
class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'status' => $this->status,
            'manager' => new UserResource($this->whenLoaded('manager')),
            'manager_id' => $this->manager_id,
            'creator' => new UserResource($this->whenLoaded('creator')),
            // Progress is appended on demand (avoids N+1 on list endpoints).
            'progress' => $this->when(isset($this->tasks_count) || $request->routeIs('*.show'), fn () => $this->progress),
            'tasks_count' => $this->whenCounted('tasks'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
