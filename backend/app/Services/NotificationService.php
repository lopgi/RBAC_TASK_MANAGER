<?php

namespace App\Services;

use App\Mail\TaskNotificationMail;
use App\Models\Notification;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Central writer for the application's notification feed. Every notification is
 * persisted to the `notifications` table (the in-app feed); when $email is true
 * a transactional mail is also dispatched and `sent_at` is stamped.
 */
class NotificationService
{
    /**
     * Persist a notification (and optionally email it).
     */
    public function send(
        User $recipient,
        string $type,
        string $title,
        string $message,
        ?Task $task = null,
        array $data = [],
        bool $email = false,
    ): Notification {
        $notification = Notification::create([
            'user_id' => $recipient->id,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'task_id' => $task?->id,
            'data' => $data ?: null,
            'channel' => $email ? 'email' : 'database',
            'is_read' => false,
        ]);

        if ($email) {
            $this->dispatchMail($recipient, $title, $message, $task, $notification);
        }

        return $notification;
    }

    /**
     * Idempotent variant used by the deadline/overdue scheduler: skips if a
     * notification of the same (recipient, task, type) already exists, so a
     * given threshold is never emailed twice.
     */
    public function sendOnce(
        User $recipient,
        string $type,
        string $title,
        string $message,
        ?Task $task = null,
        array $data = [],
        bool $email = true,
    ): ?Notification {
        $exists = Notification::where('user_id', $recipient->id)
            ->where('type', $type)
            ->when($task, fn ($q) => $q->where('task_id', $task->id))
            ->exists();

        if ($exists) {
            return null;
        }

        return $this->send($recipient, $type, $title, $message, $task, $data, $email);
    }

    private function dispatchMail(
        User $recipient,
        string $title,
        string $message,
        ?Task $task,
        Notification $notification,
    ): void {
        try {
            Mail::to($recipient->email)->send(
                new TaskNotificationMail(
                    subjectLine: $title,
                    heading: $title,
                    body: $message,
                    task: $task,
                ),
            );

            $notification->update(['sent_at' => now()]);
        } catch (\Throwable $e) {
            // Never let a mail transport failure break the request/scheduler.
            Log::error('Failed to send notification email', [
                'notification_id' => $notification->id,
                'recipient' => $recipient->email,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
