<?php

namespace App\Http\Resources;

use App\Models\LogReply;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin LogReply */
class LogReplyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'work_log_id' => $this->work_log_id,
            'user' => new UserResource($this->whenLoaded('user')),
            'user_id' => $this->user_id,
            'message' => $this->message,
            'created_at' => $this->created_at,
        ];
    }
}
