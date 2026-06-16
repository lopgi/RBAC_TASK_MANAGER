<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // recipient
            // e.g. deadline_48h, deadline_24h, deadline_12h, deadline_1h,
            // overdue_employee, overdue_manager, task_assigned, log_reply, status_change
            $table->string('type')->index();
            $table->string('title');
            $table->text('message');
            $table->foreignId('task_id')->nullable()->constrained('tasks')->cascadeOnDelete();
            $table->json('data')->nullable();
            $table->string('channel')->default('email'); // email | database
            $table->boolean('is_read')->default(false)->index();
            $table->timestamp('read_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            // Fast "has this recipient already been notified for this task/type?"
            // lookup. Deadline-threshold de-duplication is enforced in the
            // scheduler (NotificationService::sendOnce) rather than by a unique
            // constraint, because in-app types (log_reply, task_assigned,
            // status_change) are legitimately repeatable.
            $table->index(['user_id', 'task_id', 'type'], 'notif_recipient_task_type_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
