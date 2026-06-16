# RBAC Project & Task Management System

A role-based project and task management system for organizations to manage
projects, assign tasks, track work logs, and receive automated deadline
notifications. A **Laravel 12** REST API (Sanctum token auth, normalized MySQL
schema) with a **React + Vite** single-page frontend.

> - **Backend** API lives in [`/backend`](backend) — self-contained Laravel app.
> - **Frontend** SPA lives in [`/frontend`](frontend) — React 18 + Vite + Tailwind.

---

## Table of contents

1. [Feature overview](#feature-overview)
2. [Tech stack](#tech-stack)
3. [Architecture](#architecture)
4. [Database design](#database-design)
5. [RBAC model](#rbac-model)
6. [Setup & installation](#setup--installation)
7. [Demo accounts](#demo-accounts)
8. [Background jobs & email notifications](#background-jobs--email-notifications)
9. [API reference](#api-reference)
10. [Testing](#testing)
11. [Design decisions & assumptions](#design-decisions--assumptions)

---

## Feature overview

| Module | Status | Notes |
|---|---|---|
| Authentication | ✅ | Login / logout / profile / password reset, Sanctum bearer tokens |
| RBAC | ✅ | 3 roles, route middleware + Eloquent policies (defense in depth) |
| Role-based dashboards | ✅ | Separate payloads for Admin / PM / Employee |
| Project management | ✅ | CRUD, archive, progress tracking, soft deletes |
| Task management | ✅ | CRUD, assignment (with history), status workflow, timeline |
| Work logs | ✅ | Submission with hours + attachments, threaded PM replies |
| Email notifications | ✅ | 48/24/12/1h reminders + overdue alerts to employee & PM |
| Activity audit log | ✅ | User / Action / Entity / Timestamp / Old / New values |
| Search & filters | ✅ | Projects, tasks, logs — all filterable + paginated |
| Reports | ✅ | Project completion + employee productivity |
| Scheduler | ✅ | Hourly background commands for reminders & overdue alerts |
| Tests | ✅ | 33 feature + unit tests |
| Frontend SPA | ✅ | React + Vite UI: dashboards, Kanban (drag-drop), dark mode |
| Kanban board | ✅ | Drag-and-drop task status (bonus) |
| Dark mode | ✅ | Persisted theme toggle (bonus) |

---

## Tech stack

- **PHP 8.2**, **Laravel 12**
- **Laravel Sanctum** — stateless API token authentication
- **MySQL 8** (normalized schema; SQLite supported for quick local runs & tests)
- **Laravel Scheduler + Console Commands** — background deadline/overdue jobs
- **Laravel Mail (Markdown mailables)** — transactional email
- **PHPUnit** — automated tests

---

## Architecture

The backend follows a clean, layered Laravel architecture:

```
HTTP Request
   │
   ▼
routes/api.php ──► middleware: auth:sanctum + role:<slug> (RBAC gate #1)
   │
   ▼
Form Request  ──► input validation + role-aware rules
   │
   ▼
Controller    ──► authorize() via Policy (RBAC gate #2, record-level)
   │
   ├──► Service layer (NotificationService, DashboardService, ReportService, AuditLogger)
   │
   ▼
Eloquent Model (+ Enums, Scopes, Soft Deletes)
   │
   ▼
API Resource  ──► consistent JSON serialization
```

Key layers:

- **Controllers** (`app/Http/Controllers/Api`) stay thin: validate → authorize →
  delegate → return a Resource.
- **Policies** (`app/Policies`) hold record-level RBAC (e.g. "a PM may only touch
  their own projects"). The `role:` middleware is a coarse first gate.
- **Services** (`app/Services`) hold cross-cutting logic: audit writing,
  notification fan-out, dashboard/report aggregation.
- **Enums** (`app/Enums`) make statuses/priorities/roles type-safe.
- **API Resources** (`app/Http/Resources`) give every endpoint a stable shape
  and avoid leaking internal columns.

---

## Database design

Normalized schema (3NF). Entities and key relationships:

```
roles ──1:N── users
users ──1:N── projects (manager_id)            # a PM manages many projects
projects ──1:N── tasks
tasks ──1:N── task_assignments ──N:1── users   # assignment history; one active row
tasks ──1:N── work_logs ──N:1── users          # employee-authored logs
work_logs ──1:N── log_replies ──N:1── users    # threaded conversation
users ──1:N── notifications ──N:1── tasks
users ──1:N── audit_logs                       # immutable trail
```

Design highlights:

- **`task_assignments` is a first-class table**, not a column on `tasks`. This
  preserves full re-assignment history — old rows keep `is_active = false`; the
  current assignee is the single `is_active = true` row. Indexed on
  `(task_id, is_active)` and `(user_id, is_active)`.
- **`log_replies`** stores the complete PM⇄employee conversation per work log,
  ordered by `created_at`.
- **`audit_logs`** is append-only (`UPDATED_AT = null`) and stores
  `old_values` / `new_values` as JSON — it doubles as the task timeline source.
- **Soft deletes** on `users`, `projects`, `tasks` so deletions never orphan
  history or audit references.
- **Enums** persisted as native MySQL `ENUM` columns and cast to PHP enums.

See migrations in [`backend/database/migrations`](backend/database/migrations).

---

## RBAC model

Three roles, enforced at **two layers** (route middleware + policy):

| Capability | Admin | Project Manager | Employee |
|---|:---:|:---:|:---:|
| Manage users | ✅ | ❌ | ❌ |
| View all projects/tasks | ✅ | own only | assigned only |
| Create/delete projects | ✅ | ❌ | ❌ |
| Edit own projects | ✅ | ✅ | ❌ |
| Create/assign tasks | ✅ | own projects | ❌ |
| Change task status | ✅ | own projects | assigned task |
| Submit work logs | ✅ | — | assigned task |
| Reply to work logs | ✅ | own projects | own log thread |
| View audit log | ✅ | ❌ | ❌ |
| Reports | ✅ | own scope | ❌ |

- `app/Http/Middleware/EnsureUserHasRole.php` → `role:admin`, `role:admin,project_manager`
- `app/Policies/{Project,Task,WorkLog}Policy.php` → record-level checks; admins
  bypass via a `before()` hook.

---

## Setup & installation

### Prerequisites
- PHP 8.2+, Composer
- MySQL 8 (or MariaDB). _SQLite works too — see note below._

### Steps

```bash
cd backend

# 1. Install dependencies
composer install

# 2. Environment
cp .env.example .env
php artisan key:generate

# 3. Configure the database in .env
#    DB_CONNECTION=mysql / DB_DATABASE=rbac_task_manager / DB_USERNAME / DB_PASSWORD
#    (create the database first: CREATE DATABASE rbac_task_manager;)

# 4. Migrate + seed demo data
php artisan migrate --seed

# 5. Make work-log attachments publicly downloadable
php artisan storage:link

# 6. Serve the API
php artisan serve         # http://127.0.0.1:8000
```

**Quick SQLite alternative** (no DB server needed):

```bash
# in .env set: DB_CONNECTION=sqlite  (and remove the other DB_* lines)
touch database/database.sqlite
php artisan migrate --seed
```

### Run the scheduler (for email reminders)

In production, add the single Laravel cron entry:

```cron
* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1
```

Locally you can run it on demand:

```bash
php artisan tasks:send-deadline-reminders
php artisan tasks:send-overdue-alerts
# or the scheduler loop:
php artisan schedule:work
```

Emails default to the `log` mailer (written to `storage/logs/laravel.log`) so you
can verify them without an SMTP server. Set the `MAIL_*` vars to use real SMTP.

---

## Demo accounts

Seeded by `DatabaseSeeder` — **password is `password`** for all:

| Role | Email |
|---|---|
| Admin | `admin@taskmanager.test` |
| Project Manager | `pm@taskmanager.test` |
| Project Manager | `pm2@taskmanager.test` |
| Employee | `employee@taskmanager.test` |
| Employee | `employee2@taskmanager.test` |
| Employee | `employee3@taskmanager.test` |

---

## Frontend (React SPA)

A single-page app in [`/frontend`](frontend) built with **React 18 + Vite +
Tailwind CSS v4**, using **React Query** for server state, **React Router** for
navigation, and **@hello-pangea/dnd** for the Kanban board.

### Features

- **Auth** — login, forgot/reset password, persisted bearer-token session.
- **Role-based UI** — the sidebar, dashboards, and actions adapt to the user's
  role; routes are guarded client-side (and enforced server-side).
- **Dashboards** — distinct Admin / PM / Employee views with charts (Recharts):
  status pies, productivity bars, progress bars, upcoming deadlines.
- **Projects** — card grid with filters, create/edit/archive/delete, detail page
  with progress + per-project report.
- **Tasks** — **Kanban board with drag-and-drop** status changes, plus a list
  view with filters; detail page with status control, assignment, work logs,
  and an audit **timeline**.
- **Work logs** — submit with hours + file attachment, threaded PM⇄employee
  replies, authenticated attachment downloads.
- **Admin** — user management (CRUD) and the audit-log explorer.
- **Reports** — project and employee reports.
- **Notifications** — header bell with unread badge (polls every 30s) + full feed.
- **Dark mode** — toggle in the header, persisted to `localStorage`.

### Setup

```bash
cd frontend
npm install
cp .env.example .env       # VITE_API_URL defaults to /api (proxied to the backend)
npm run dev                # http://localhost:5173
```

The Vite dev server proxies `/api` to the Laravel backend at
`http://127.0.0.1:8000`. **If port 8000 is busy**, run the backend on another
port and point the proxy at it:

```bash
# terminal 1 — backend on an alternate port
php artisan serve --port=9000

# terminal 2 — frontend, told where the API is
VITE_BACKEND_URL=http://127.0.0.1:9000 npm run dev
```

Production build: `npm run build` → static assets in `frontend/dist` (serve
behind any static host; set `VITE_API_URL` to the deployed API origin).

### Run the whole stack locally

```bash
# 1. backend
cd backend && php artisan serve            # http://127.0.0.1:8000

# 2. frontend (new terminal)
cd frontend && npm run dev                 # http://localhost:5173

# 3. open http://localhost:5173 and log in with a demo account
```

---

## Background jobs & email notifications

Two scheduled console commands (run hourly via the Laravel scheduler):

- **`tasks:send-deadline-reminders`** — emails the assignee at the
  **48h / 24h / 12h / 1h** thresholds. Windows are non-overlapping so each
  reminder fires exactly once as time passes; the PM gets a single heads-up at
  the 24h mark.
- **`tasks:send-overdue-alerts`** — once a deadline passes, emails **separate**
  alerts to the assigned employee and the project manager.

De-duplication is handled by `NotificationService::sendOnce()`, which records
every notification in the `notifications` table (the in-app feed) and skips a
recipient/task/type that was already sent — so reruns never double-send.

---

## API reference

Base URL: `http://127.0.0.1:8000/api`. All authenticated routes require
`Authorization: Bearer <token>` and `Accept: application/json`.

A ready-to-import **Postman collection** is in
[`docs/postman_collection.json`](docs/postman_collection.json) and a full
endpoint catalogue in [`docs/API.md`](docs/API.md).

### Auth
| Method | Path | Access |
|---|---|---|
| POST | `/login` | public |
| POST | `/forgot-password` | public |
| POST | `/reset-password` | public |
| POST | `/logout` | any auth |
| GET | `/me` | any auth |

### Core
| Method | Path | Access |
|---|---|---|
| GET | `/dashboard` | any auth (role-shaped) |
| GET/POST | `/projects` | list: scoped · create: admin |
| GET/PATCH/DELETE | `/projects/{id}` | view/edit: scoped · delete: admin |
| POST | `/projects/{id}/archive` | admin, owning PM |
| GET/POST | `/tasks` | list: scoped · create: admin/PM |
| GET/PATCH/DELETE | `/tasks/{id}` | scoped |
| PATCH | `/tasks/{id}/status` | admin/PM/assignee |
| POST | `/tasks/{id}/assign` | admin/owning PM |
| GET | `/tasks/{id}/timeline` | scoped (audit history) |
| GET/POST | `/tasks/{id}/work-logs` | view: scoped · submit: assignee |
| GET | `/work-logs` | scoped feed (filters) |
| GET | `/work-logs/{id}` | scoped |
| POST | `/work-logs/{id}/replies` | admin/PM/author |
| GET | `/work-logs/{id}/attachment` | scoped download |
| GET | `/notifications` · `/notifications/unread-count` | own feed |
| POST | `/notifications/{id}/read` · `/notifications/read-all` | own feed |
| GET | `/reports/projects/{id}` · `/reports/employees/{id}` | admin, PM |
| GET/POST/PATCH/DELETE | `/users` | **admin only** |
| GET | `/roles` | admin |
| GET | `/audit-logs` | **admin only** |

### Example: login → create task

```bash
# login
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"pm@taskmanager.test","password":"password"}'

# create a task (use the returned token)
curl -X POST http://127.0.0.1:8000/api/tasks \
  -H "Authorization: Bearer <TOKEN>" -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"project_id":1,"title":"Ship it","priority":"high","deadline":"2026-07-01T17:00:00","assignee_id":4}'
```

### Filtering & pagination

All list endpoints are paginated (`?per_page=` and `?page=`) and accept filters:

- **Projects:** `status`, `manager_id`, `start_date`, `end_date`, `q`
- **Tasks:** `status`, `priority`, `assignee_id`, `project_id`,
  `deadline_from`, `deadline_to`, `overdue`, `q`
- **Work logs:** `employee_id`, `project_id`, `task_id`, `date_from`, `date_to`
- **Audit logs:** `user_id`, `action`, `entity_type`, `entity_id`, `date_from`, `date_to`

---

## Testing

```bash
cd backend
php artisan test
```

Tests run against an in-memory SQLite database (configured in `phpunit.xml`) so
they need no external services. Coverage spans authentication, RBAC enforcement
across all three roles, the task assignment/status workflow, work-log
submission & replies, dashboards, and the deadline/overdue scheduler (with
`Mail::fake()`).

```
Tests:  33 passed (76 assertions)
```

---

## Design decisions & assumptions

- **Token auth (Sanctum) over sessions** — the API is meant to back a decoupled
  SPA/mobile client, so stateless bearer tokens are the natural fit. Password
  reset links point at `FRONTEND_URL`.
- **Assignment history as a table** — chosen over a simple `tasks.assignee_id`
  column to satisfy the "view timeline / history tracking" requirement without
  losing prior assignees.
- **Audit log doubles as the timeline** — rather than a separate task-history
  table, the task timeline reads back from `audit_logs` filtered by entity,
  keeping one source of truth for "who changed what".
- **Two-layer RBAC** — coarse `role:` middleware plus fine-grained policies.
  Either alone would suffice for many cases; together they fail safe.
- **Notification de-dup in app logic, not a DB unique constraint** — the
  `notifications` table serves both repeatable in-app events (replies,
  assignments) and once-only email thresholds, so uniqueness is enforced
  selectively in `sendOnce()`.
- **One parametrized Mailable** (`TaskNotificationMail`) drives every email type
  to avoid template duplication.
- **`MAIL_MAILER=log` by default** so reviewers can verify notification content
  immediately without SMTP credentials.
- **Single employee per task (active assignment)** — matches the spec's
  "Assigned Employee" (singular); the schema can already support multiple via
  the assignments table if that requirement changes.
```
