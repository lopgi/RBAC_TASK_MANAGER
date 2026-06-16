<?php

namespace Tests;

use App\Enums\RoleSlug;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /** Ensure the three roles exist for the test database. */
    protected function seedRoles(): void
    {
        foreach (RoleSlug::cases() as $slug) {
            Role::firstOrCreate(['slug' => $slug->value], ['name' => $slug->label()]);
        }
    }

    /** Create a user bound to a given role slug. */
    protected function userWithRole(RoleSlug $slug, array $attributes = []): User
    {
        $this->seedRoles();

        return User::factory()->create([
            'role_id' => Role::where('slug', $slug->value)->value('id'),
            ...$attributes,
        ]);
    }

    protected function admin(array $attributes = []): User
    {
        return $this->userWithRole(RoleSlug::Admin, $attributes);
    }

    protected function projectManager(array $attributes = []): User
    {
        return $this->userWithRole(RoleSlug::ProjectManager, $attributes);
    }

    protected function employee(array $attributes = []): User
    {
        return $this->userWithRole(RoleSlug::Employee, $attributes);
    }
}
