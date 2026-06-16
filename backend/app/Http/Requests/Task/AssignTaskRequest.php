<?php

namespace App\Http\Requests\Task;

use App\Enums\RoleSlug;
use App\Models\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssignTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'assignee_id' => [
                'required',
                Rule::exists('users', 'id')->where(
                    fn ($q) => $q->whereIn(
                        'role_id',
                        Role::where('slug', RoleSlug::Employee->value)->select('id')
                    )->where('is_active', true)
                ),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'assignee_id.exists' => 'The assignee must be an active Employee.',
        ];
    }
}
