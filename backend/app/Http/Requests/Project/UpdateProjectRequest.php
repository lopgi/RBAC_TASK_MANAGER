<?php

namespace App\Http\Requests\Project;

use App\Enums\ProjectStatus;
use App\Enums\RoleSlug;
use App\Models\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // Project Managers may edit their projects but cannot re-assign the
        // manager — only admins may change ownership.
        $isAdmin = $this->user()?->isAdmin();

        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'status' => ['sometimes', Rule::enum(ProjectStatus::class)],
            'manager_id' => [
                $isAdmin ? 'sometimes' : 'prohibited',
                Rule::exists('users', 'id')->where(
                    fn ($q) => $q->whereIn(
                        'role_id',
                        Role::where('slug', RoleSlug::ProjectManager->value)->select('id')
                    )
                ),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'manager_id.prohibited' => 'Only an administrator can reassign a project manager.',
            'manager_id.exists' => 'The selected manager must be a valid Project Manager.',
        ];
    }
}
