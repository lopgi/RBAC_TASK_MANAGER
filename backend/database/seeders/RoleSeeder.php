<?php

namespace Database\Seeders;

use App\Enums\RoleSlug;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [RoleSlug::Admin, 'Admin', 'Full system access'],
            [RoleSlug::ProjectManager, 'Project Manager', 'Manages assigned projects'],
            [RoleSlug::Employee, 'Employee', 'Works on assigned tasks'],
        ];

        foreach ($roles as [$slug, $name, $description]) {
            Role::updateOrCreate(
                ['slug' => $slug->value],
                ['name' => $name, 'description' => $description],
            );
        }
    }
}
