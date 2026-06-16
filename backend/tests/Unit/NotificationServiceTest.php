<?php

namespace Tests\Unit;

use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class NotificationServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_send_persists_a_database_notification(): void
    {
        $user = $this->employee();
        $service = app(NotificationService::class);

        $service->send($user, 'task_assigned', 'Title', 'Body');

        $this->assertDatabaseHas('notifications', [
            'user_id' => $user->id, 'type' => 'task_assigned', 'channel' => 'database',
        ]);
    }

    public function test_send_once_is_idempotent_per_recipient_type(): void
    {
        Mail::fake();
        $user = $this->employee();
        $service = app(NotificationService::class);

        $first = $service->sendOnce($user, 'deadline_1h', 'T', 'B', email: true);
        $second = $service->sendOnce($user, 'deadline_1h', 'T', 'B', email: true);

        $this->assertNotNull($first);
        $this->assertNull($second);
        $this->assertEquals(1, Notification::where('type', 'deadline_1h')->count());
    }
}
