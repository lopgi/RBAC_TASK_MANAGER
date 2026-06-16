<?php

namespace App\Http\Resources;

use App\Models\WorkLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin WorkLog */
class WorkLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'task_id' => $this->task_id,
            'task' => new TaskResource($this->whenLoaded('task')),
            'user' => new UserResource($this->whenLoaded('user')),
            'user_id' => $this->user_id,
            'description' => $this->description,
            'hours_worked' => $this->hours_worked,
            'attachment_name' => $this->attachment_name,
            'attachment_url' => $this->attachment_path
                ? route('work-logs.attachment', $this->id)
                : null,
            'logged_at' => $this->logged_at,
            'replies' => LogReplyResource::collection($this->whenLoaded('replies')),
            'replies_count' => $this->whenCounted('replies'),
            'created_at' => $this->created_at,
        ];
    }
}
