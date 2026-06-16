<?php

namespace App\Models;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Task extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'description',
        'priority',
        'status',
        'deadline',
        'estimated_hours',
        'project_id',
        'created_by',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'deadline' => 'datetime',
            'completed_at' => 'datetime',
            'estimated_hours' => 'decimal:2',
            'priority' => TaskPriority::class,
            'status' => TaskStatus::class,
        ];
    }

    // ---------------------------------------------------------------------
    // Relationships
    // ---------------------------------------------------------------------

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(TaskAssignment::class);
    }

    /** The current (active) assignment record, eager-loadable with its user. */
    public function activeAssignment(): HasOne
    {
        return $this->hasOne(TaskAssignment::class)->where('is_active', true);
    }

    /** Convenience accessor: the currently assigned employee (via active assignment). */
    public function getAssigneeAttribute(): ?User
    {
        return $this->activeAssignment?->user;
    }

    public function workLogs(): HasMany
    {
        return $this->hasMany(WorkLog::class);
    }

    // ---------------------------------------------------------------------
    // Scopes
    // ---------------------------------------------------------------------

    /** Tasks whose active assignee is the given user. */
    public function scopeAssignedTo(Builder $query, int $userId): Builder
    {
        return $query->whereHas('activeAssignment', fn ($q) => $q->where('user_id', $userId));
    }

    public function scopeOverdue(Builder $query): Builder
    {
        return $query->whereNotNull('deadline')
            ->where('deadline', '<', now())
            ->where('status', '!=', TaskStatus::Completed->value);
    }

    public function isOverdue(): bool
    {
        return $this->deadline
            && $this->deadline->isPast()
            && $this->status !== TaskStatus::Completed;
    }
}
