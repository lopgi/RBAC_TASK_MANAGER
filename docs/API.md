# API Reference

Base URL: `http://127.0.0.1:8000/api`

All requests should send `Accept: application/json`. Authenticated requests
require `Authorization: Bearer <token>` (obtained from `POST /login`).

Standard responses:
- `200/201` success, `422` validation error `{ message, errors }`,
  `401` unauthenticated, `403` forbidden, `404` not found.
- List endpoints are paginated: `{ data: [...], links: {...}, meta: {...} }`.

---

## Authentication

### POST `/login`
```json
{ "email": "admin@taskmanager.test", "password": "password", "device_name": "web" }
```
→ `{ "token": "...", "user": { ... } }`

### POST `/logout`  — revokes the current token.
### GET `/me`  — current user profile.
### POST `/forgot-password`
```json
{ "email": "user@example.com" }
```
### POST `/reset-password`
```json
{ "token": "<from email>", "email": "user@example.com",
  "password": "newSecret123", "password_confirmation": "newSecret123" }
```

---

## Dashboard

### GET `/dashboard`
Returns a role-shaped payload (`data.role` = `admin` | `project_manager` | `employee`)
with totals, status breakdowns, upcoming deadlines / due-soon tasks, and
productivity widgets.

---

## Projects

| Method | Path | Body / notes |
|---|---|---|
| GET | `/projects` | filters: `status, manager_id, start_date, end_date, q, per_page` |
| POST | `/projects` | `{ name, manager_id, description?, start_date?, end_date?, status? }` (admin) |
| GET | `/projects/{id}` | includes `progress` |
| PATCH | `/projects/{id}` | partial update; `manager_id` admin-only |
| POST | `/projects/{id}/archive` | sets status to `archived` |
| DELETE | `/projects/{id}` | soft delete (admin) |

`status` ∈ `planning | active | completed | archived`.

---

## Tasks

| Method | Path | Body / notes |
|---|---|---|
| GET | `/tasks` | filters: `status, priority, assignee_id, project_id, deadline_from, deadline_to, overdue, q` |
| POST | `/tasks` | `{ project_id, title, priority?, status?, deadline?, estimated_hours?, assignee_id? }` |
| GET | `/tasks/{id}` | includes assignments + assignee |
| PATCH | `/tasks/{id}` | partial update |
| PATCH | `/tasks/{id}/status` | `{ status }` (assignee allowed) |
| POST | `/tasks/{id}/assign` | `{ assignee_id }` (admin / owning PM) |
| GET | `/tasks/{id}/timeline` | audit-trail history |
| DELETE | `/tasks/{id}` | soft delete |

`priority` ∈ `low | medium | high | critical`.
`status` ∈ `todo | in_progress | in_review | completed | blocked`.

---

## Work logs

| Method | Path | Body / notes |
|---|---|---|
| GET | `/tasks/{id}/work-logs` | logs for one task |
| POST | `/tasks/{id}/work-logs` | multipart: `description, hours_worked, logged_at?, attachment?` (assignee) |
| GET | `/work-logs` | feed; filters: `employee_id, project_id, task_id, date_from, date_to` |
| GET | `/work-logs/{id}` | includes reply thread |
| POST | `/work-logs/{id}/replies` | `{ message }` |
| GET | `/work-logs/{id}/attachment` | downloads the file |

---

## Notifications

| Method | Path | Notes |
|---|---|---|
| GET | `/notifications` | `?unread=1` to filter |
| GET | `/notifications/unread-count` | `{ unread_count }` |
| POST | `/notifications/{id}/read` | mark one read |
| POST | `/notifications/read-all` | mark all read |

---

## Reports (admin, PM)

| Method | Path | Returns |
|---|---|---|
| GET | `/reports/projects/{id}` | completion %, totals, hours logged |
| GET | `/reports/employees/{id}` | assigned/completed, avg completion time, hours |

---

## Admin only

| Method | Path | Notes |
|---|---|---|
| GET | `/users` | filters: `role, is_active, q` |
| POST | `/users` | `{ name, email, password, password_confirmation, role_id, phone?, is_active? }` |
| GET | `/users/{id}` | |
| PATCH | `/users/{id}` | partial update |
| DELETE | `/users/{id}` | soft delete |
| GET | `/roles` | role reference list |
| GET | `/audit-logs` | filters: `user_id, action, entity_type, entity_id, date_from, date_to` |
