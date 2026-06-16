<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_log_in_with_valid_credentials_and_receives_a_token(): void
    {
        $user = $this->employee(['email' => 'eva@test.com', 'password' => 'password']);

        $response = $this->postJson('/api/login', [
            'email' => 'eva@test.com',
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'email', 'role']]);

        $this->assertNotNull($user->fresh()->last_login_at);
        $this->assertDatabaseHas('audit_logs', ['action' => 'login', 'user_id' => $user->id]);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        $this->employee(['email' => 'eva@test.com']);

        $this->postJson('/api/login', ['email' => 'eva@test.com', 'password' => 'wrong'])
            ->assertStatus(422);
    }

    public function test_deactivated_user_cannot_log_in(): void
    {
        $this->employee(['email' => 'eva@test.com', 'password' => 'password', 'is_active' => false]);

        $this->postJson('/api/login', ['email' => 'eva@test.com', 'password' => 'password'])
            ->assertStatus(422);
    }

    public function test_unauthenticated_request_is_rejected(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_authenticated_user_can_fetch_their_profile_and_log_out(): void
    {
        $user = $this->admin();
        $token = $user->createToken('test')->plainTextToken;

        $this->withToken($token)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.email', $user->email);

        $this->withToken($token)->postJson('/api/logout')->assertOk();
    }
}
