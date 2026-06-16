<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    /** Admins bypass every check. */
    public function before(User $user, string $ability): ?bool
    {
        return $user->isAdmin() ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return true; // Controller scopes the listing per role.
    }

    public function view(User $user, Project $project): bool
    {
        if ($user->isProjectManager()) {
            return $project->manager_id === $user->id;
        }

        // Employees may view a project they have a task in.
        return $project->tasks()
            ->whereHas('activeAssignment', fn ($q) => $q->where('user_id', $user->id))
            ->exists();
    }

    public function create(User $user): bool
    {
        return false; // Admin only (handled by before()).
    }

    public function update(User $user, Project $project): bool
    {
        return $user->isProjectManager() && $project->manager_id === $user->id;
    }

    public function archive(User $user, Project $project): bool
    {
        return $this->update($user, $project);
    }

    public function delete(User $user, Project $project): bool
    {
        return false; // Admin only.
    }
}
