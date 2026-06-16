<?php

namespace App\Http\Requests\Project;

use App\Enums\ProjectStatus;
use App\Enums\RoleSlug;
use App\Models\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Authorisation handled by the policy in the controller.
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'status' => ['nullable', Rule::enum(ProjectStatus::class)],
            'manager_id' => [
                'required',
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
            'manager_id.exists' => 'The selected manager must be a valid Project Manager.',
        ];
    }
}
