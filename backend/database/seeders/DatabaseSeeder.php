<?php

namespace Database\Seeders;

use App\Enums\RoleSlug;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Role;
use App\Models\Task;
use App\Models\TaskAssignment;
use App\Models\User;
use App\Models\WorkLog;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RoleSeeder::class);

        $adminRole = Role::where('slug', RoleSlug::Admin->value)->first();
        $pmRole = Role::where('slug', RoleSlug::ProjectManager->value)->first();
        $empRole = Role::where('slug', RoleSlug::Employee->value)->first();

        // ---- Demo accounts (password: "password") -----------------------
        $admin = User::updateOrCreate(
            ['email' => 'admin@taskmanager.test'],
            ['name' => 'System Admin', 'password' => Hash::make('password'), 'role_id' => $adminRole->id, 'is_active' => true],
        );

        $pm1 = User::updateOrCreate(
            ['email' => 'pm@taskmanager.test'],
            ['name' => 'Priya Manager', 'password' => Hash::make('password'), 'role_id' => $pmRole->id, 'is_active' => true],
        );

        $pm2 = User::updateOrCreate(
            ['email' => 'pm2@taskmanager.test'],
            ['name' => 'Raj Lead', 'password' => Hash::make('password'), 'role_id' => $pmRole->id, 'is_active' => true],
        );

        $emp1 = User::updateOrCreate(
            ['email' => 'employee@taskmanager.test'],
            ['name' => 'Eva Employee', 'password' => Hash::make('password'), 'role_id' => $empRole->id, 'is_active' => true],
        );

        $emp2 = User::updateOrCreate(
            ['email' => 'employee2@taskmanager.test'],
            ['name' => 'Sam Worker', 'password' => Hash::make('password'), 'role_id' => $empRole->id, 'is_active' => true],
        );

        $emp3 = User::updateOrCreate(
            ['email' => 'employee3@taskmanager.test'],
            ['name' => 'Mia Dev', 'password' => Hash::make('password'), 'role_id' => $empRole->id, 'is_active' => true],
        );

        $managers = [$pm1, $pm2];
        $employees = [$emp1, $emp2, $emp3];

        // ---- Projects, tasks, assignments, work logs --------------------
        foreach ($managers as $manager) {
            Project::factory()
                ->count(2)
                ->create([
                    'manager_id' => $manager->id,
                    'created_by' => $admin->id,
                ])
                ->each(function (Project $project) use ($employees) {
                    Task::factory()
                        ->count(5)
                        ->create([
                            'project_id' => $project->id,
                            'created_by' => $project->manager_id,
                        ])
                        ->each(function (Task $task) use ($employees, $project) {
                            $employee = $employees[array_rand($employees)];

                            TaskAssignment::create([
                                'task_id' => $task->id,
                                'user_id' => $employee->id,
                                'assigned_by' => $project->manager_id,
                                'is_active' => true,
                                'assigned_at' => now(),
                            ]);

                            if ($task->status !== TaskStatus::Todo) {
                                WorkLog::factory()->count(rand(1, 3))->create([
                                    'task_id' => $task->id,
                                    'user_id' => $employee->id,
                                ]);
                            }
                        });
                });
        }

        $this->command->info('Seeded demo data. Login with admin@taskmanager.test / password');
    }
}
