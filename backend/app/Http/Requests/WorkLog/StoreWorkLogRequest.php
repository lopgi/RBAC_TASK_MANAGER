<?php

namespace App\Http\Requests\WorkLog;

use Illuminate\Foundation\Http\FormRequest;

class StoreWorkLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'description' => ['required', 'string', 'max:5000'],
            'hours_worked' => ['required', 'numeric', 'min:0', 'max:24'],
            'logged_at' => ['nullable', 'date'],
            // Optional file attachment (max 10 MB).
            'attachment' => ['nullable', 'file', 'max:10240', 'mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg,zip,txt'],
        ];
    }
}
