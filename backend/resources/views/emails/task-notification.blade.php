@component('mail::message')
# {{ $heading }}

{{ $body }}

@isset($task)
@component('mail::panel')
**Task:** {{ $task->title }}
@if($task->deadline)
**Deadline:** {{ $task->deadline->format('D, d M Y H:i') }}
@endif
**Priority:** {{ ucfirst($task->priority->value) }}
**Status:** {{ str_replace('_', ' ', ucfirst($task->status->value)) }}
@endcomponent
@endisset

@isset($actionUrl)
@component('mail::button', ['url' => $actionUrl])
View Task
@endcomponent
@endisset

Thanks,<br>
{{ config('app.name') }}
@endcomponent
