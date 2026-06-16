<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->isAdmin() ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return true; // Controller scopes the listing per role.
    }

    public function view(User $user, Task $task): bool
    {
        if ($user->isProjectManager()) {
            return $task->project->manager_id === $user->id;
        }

        return $this->isAssignee($user, $task);
    }

    public function create(User $user): bool
    {
        // PMs create tasks; the controller additionally verifies they own the
        // target project before persisting.
        return $user->isProjectManager();
    }

    public function update(User $user, Task $task): bool
    {
        return $user->isProjectManager() && $task->project->manager_id === $user->id;
    }

    public function assign(User $user, Task $task): bool
    {
        return $this->update($user, $task);
    }

    public function delete(User $user, Task $task): bool
    {
        return $this->update($user, $task);
    }

    /**
     * Status changes: PMs on their projects, plus the assigned employee
     * (employees may progress their own task).
     */
    public function updateStatus(User $user, Task $task): bool
    {
        if ($user->isProjectManager()) {
            return $task->project->manager_id === $user->id;
        }

        return $this->isAssignee($user, $task);
    }

    private function isAssignee(User $user, Task $task): bool
    {
        return $task->assignments()
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->exists();
    }
}
