# RBAC Task Manager — Backend (Laravel 12 API)

This is the API backend for the Role-Based Project & Task Management System.
**Full project documentation, architecture, and the API reference live in the
[repository root README](../README.md).**

## Quick start

```bash
composer install
cp .env.example .env
php artisan key:generate

# configure DB in .env (MySQL by default; or switch to sqlite), then:
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Demo login: `admin@taskmanager.test` / `password`
(also `pm@taskmanager.test`, `employee@taskmanager.test`).

## Run the tests

```bash
php artisan test
```

## Scheduler (deadline & overdue emails)

```bash
# production: one cron entry
* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1

# locally, on demand:
php artisan tasks:send-deadline-reminders
php artisan tasks:send-overdue-alerts
```

## Project layout

| Path | Purpose |
|---|---|
| `app/Http/Controllers/Api` | REST controllers |
| `app/Http/Requests` | Validation (Form Requests) |
| `app/Http/Resources` | JSON serializers |
| `app/Policies` | Record-level RBAC |
| `app/Http/Middleware/EnsureUserHasRole.php` | `role:` route guard |
| `app/Services` | Audit, notifications, dashboards, reports |
| `app/Console/Commands` | Scheduled deadline/overdue jobs |
| `app/Enums` | Type-safe roles/statuses/priorities |
| `database/migrations` | Normalized schema |
| `database/seeders` | Demo data |
| `routes/api.php` | API routes |
| `tests/` | Feature + unit tests |
