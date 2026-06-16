<?php

namespace Tests\Feature;

use App\Models\Project;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProjectAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_a_project(): void
    {
        $admin = $this->admin();
        $pm = $this->projectManager();
        Sanctum::actingAs($admin);

        $this->postJson('/api/projects', [
            'name' => 'New Project',
            'manager_id' => $pm->id,
            'status' => 'active',
        ])->assertCreated()->assertJsonPath('data.name', 'New Project');

        $this->assertDatabaseHas('projects', ['name' => 'New Project', 'manager_id' => $pm->id]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'created', 'entity_type' => 'Project']);
    }

    public function test_project_manager_cannot_create_a_project(): void
    {
        $pm = $this->projectManager();
        Sanctum::actingAs($pm);

        $this->postJson('/api/projects', [
            'name' => 'Nope',
            'manager_id' => $pm->id,
        ])->assertForbidden();
    }

    public function test_employee_cannot_create_a_project(): void
    {
        $pm = $this->projectManager();
        Sanctum::actingAs($this->employee());

        // Valid payload so the request passes validation and reaches the policy.
        $this->postJson('/api/projects', ['name' => 'Nope', 'manager_id' => $pm->id])
            ->assertForbidden();
    }

    public function test_project_manager_only_sees_their_own_projects(): void
    {
        $pmA = $this->projectManager();
        $pmB = $this->projectManager();

        Project::factory()->create(['manager_id' => $pmA->id]);
        Project::factory()->count(2)->create(['manager_id' => $pmB->id]);

        Sanctum::actingAs($pmA);

        $this->getJson('/api/projects')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_project_manager_cannot_view_another_managers_project(): void
    {
        $pmA = $this->projectManager();
        $pmB = $this->projectManager();
        $project = Project::factory()->create(['manager_id' => $pmB->id]);

        Sanctum::actingAs($pmA);

        $this->getJson("/api/projects/{$project->id}")->assertForbidden();
    }

    public function test_manager_cannot_reassign_project_owner(): void
    {
        $pm = $this->projectManager();
        $otherPm = $this->projectManager();
        $project = Project::factory()->create(['manager_id' => $pm->id]);

        Sanctum::actingAs($pm);

        // manager_id is prohibited for non-admins.
        $this->patchJson("/api/projects/{$project->id}", ['manager_id' => $otherPm->id])
            ->assertStatus(422);
    }

    public function test_only_admin_can_delete_a_project(): void
    {
        $pm = $this->projectManager();
        $project = Project::factory()->create(['manager_id' => $pm->id]);

        Sanctum::actingAs($pm);
        $this->deleteJson("/api/projects/{$project->id}")->assertForbidden();

        Sanctum::actingAs($this->admin());
        $this->deleteJson("/api/projects/{$project->id}")->assertOk();
        $this->assertSoftDeleted('projects', ['id' => $project->id]);
    }
}
