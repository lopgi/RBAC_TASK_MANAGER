<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\WorkLog\StoreLogReplyRequest;
use App\Http\Requests\WorkLog\StoreWorkLogRequest;
use App\Http\Resources\LogReplyResource;
use App\Http\Resources\WorkLogResource;
use App\Models\Task;
use App\Models\WorkLog;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class WorkLogController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly NotificationService $notifications,
    ) {}

    /**
     * Global work-log feed, scoped by role and filterable.
     * Filters: employee_id, project_id, task_id, date_from, date_to.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        $query = WorkLog::query()
            ->with(['user.role', 'task.project', 'replies.user.role'])
            ->withCount('replies');

        if ($user->isProjectManager()) {
            $query->whereHas('task.project', fn ($q) => $q->where('manager_id', $user->id));
        } elseif ($user->isEmployee()) {
            $query->where('user_id', $user->id);
        }

        $query
            ->when($request->filled('employee_id'), fn ($q) => $q->where('user_id', $request->integer('employee_id')))
            ->when($request->filled('task_id'), fn ($q) => $q->where('task_id', $request->integer('task_id')))
            ->when($request->filled('project_id'), fn ($q) => $q->whereHas('task', fn ($t) => $t->where('project_id', $request->integer('project_id'))))
            ->when($request->filled('date_from'), fn ($q) => $q->where('logged_at', '>=', $request->date('date_from')))
            ->when($request->filled('date_to'), fn ($q) => $q->where('logged_at', '<=', $request->date('date_to')));

        $logs = $query->orderByDesc('logged_at')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return WorkLogResource::collection($logs);
    }

    /** Logs for a single task (full thread context). */
    public function forTask(Task $task): AnonymousResourceCollection
    {
        $this->authorize('view', $task);

        $logs = $task->workLogs()
            ->with(['user.role', 'replies.user.role'])
            ->orderByDesc('logged_at')
            ->paginate(20);

        return WorkLogResource::collection($logs);
    }

    /** Employee submits a work log against an assigned task. */
    public function store(StoreWorkLogRequest $request, Task $task): JsonResponse
    {
        $this->authorize('create', [WorkLog::class, $task]);

        $attachmentPath = null;
        $attachmentName = null;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentPath = $file->store('work-logs', 'public');
            $attachmentName = $file->getClientOriginalName();
        }

        $log = $task->workLogs()->create([
            'user_id' => $request->user()->id,
            'description' => $request->input('description'),
            'hours_worked' => $request->input('hours_worked'),
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'logged_at' => $request->input('logged_at', now()),
        ]);

        $this->audit->log('log_submitted', $log,
            newValues: ['task_id' => $task->id, 'hours_worked' => $log->hours_worked],
            description: "Logged {$log->hours_worked}h on \"{$task->title}\"",
        );

        // Notify the managing PM that a new log needs review.
        $manager = $task->project->manager;
        if ($manager) {
            $this->notifications->send(
                $manager,
                'work_log',
                'New work log submitted',
                "{$request->user()->name} logged {$log->hours_worked}h on \"{$task->title}\".",
                $task,
            );
        }

        return (new WorkLogResource($log->load('user.role')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(WorkLog $workLog): WorkLogResource
    {
        $this->authorize('view', $workLog);

        return new WorkLogResource(
            $workLog->load(['user.role', 'task.project', 'replies.user.role'])
        );
    }

    /** Add a reply to the work-log conversation thread. */
    public function reply(StoreLogReplyRequest $request, WorkLog $workLog): JsonResponse
    {
        $this->authorize('reply', $workLog);

        $reply = $workLog->replies()->create([
            'user_id' => $request->user()->id,
            'message' => $request->input('message'),
        ]);

        $this->audit->log('log_reply', $workLog,
            newValues: ['reply_id' => $reply->id],
            description: 'Replied to a work log',
        );

        // Notify the "other side" of the thread.
        $recipient = $request->user()->id === $workLog->user_id
            ? $workLog->task->project->manager
            : $workLog->user;

        if ($recipient && $recipient->id !== $request->user()->id) {
            $this->notifications->send(
                $recipient,
                'log_reply',
                'New reply on a work log',
                "{$request->user()->name} replied to a work log on \"{$workLog->task->title}\".",
                $workLog->task,
                email: true,
            );
        }

        return (new LogReplyResource($reply->load('user.role')))
            ->response()
            ->setStatusCode(201);
    }

    /** Stream a work-log attachment (authorised viewers only). */
    public function attachment(WorkLog $workLog): StreamedResponse
    {
        $this->authorize('view', $workLog);

        abort_if(! $workLog->attachment_path || ! Storage::disk('public')->exists($workLog->attachment_path), 404, 'Attachment not found.');

        return Storage::disk('public')->download(
            $workLog->attachment_path,
            $workLog->attachment_name
        );
    }
}
