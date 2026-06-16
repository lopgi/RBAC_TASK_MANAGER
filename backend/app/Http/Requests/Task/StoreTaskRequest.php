<?php

namespace App\Http\Requests\Task;

use App\Enums\RoleSlug;
use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'project_id' => ['required', Rule::exists('projects', 'id')->whereNull('deleted_at')],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'priority' => ['nullable', Rule::enum(TaskPriority::class)],
            'status' => ['nullable', Rule::enum(TaskStatus::class)],
            'deadline' => ['nullable', 'date'],
            'estimated_hours' => ['nullable', 'numeric', 'min:0', 'max:9999'],
            // Optional initial assignment to an employee.
            'assignee_id' => [
                'nullable',
                Rule::exists('users', 'id')->where(
                    fn ($q) => $q->whereIn(
                        'role_id',
                        Role::where('slug', RoleSlug::Employee->value)->select('id')
                    )
                ),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'assignee_id.exists' => 'The assignee must be a valid Employee.',
        ];
    }
}
