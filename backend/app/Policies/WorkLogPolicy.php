<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;
use App\Models\WorkLog;

class WorkLogPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->isAdmin() ? true : null;
    }

    public function view(User $user, WorkLog $log): bool
    {
        if ($user->isProjectManager()) {
            return $log->task->project->manager_id === $user->id;
        }

        return $log->user_id === $user->id;
    }

    /** Only the assigned employee may submit a work log against a task. */
    public function create(User $user, Task $task): bool
    {
        if (! $user->isEmployee()) {
            return false;
        }

        return $task->assignments()
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->exists();
    }

    /**
     * Replies form a two-way thread: the PM owning the project and the
     * employee who authored the log may both reply.
     */
    public function reply(User $user, WorkLog $log): bool
    {
        if ($user->isProjectManager()) {
            return $log->task->project->manager_id === $user->id;
        }

        return $log->user_id === $user->id;
    }
}
