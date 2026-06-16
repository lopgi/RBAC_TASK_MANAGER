# RBAC Task Manager — Frontend (React + Vite)

Single-page UI for the Role-Based Project & Task Management System.
**Full project docs are in the [repository root README](../README.md).**

## Stack

React 18 · Vite · Tailwind CSS v4 · React Router · TanStack Query ·
@hello-pangea/dnd (Kanban) · Recharts · lucide-react · react-hot-toast

## Quick start

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5173
```

The dev server proxies `/api` to the Laravel backend on `http://127.0.0.1:8000`.
If that port is taken, point the proxy elsewhere:

```bash
VITE_BACKEND_URL=http://127.0.0.1:9000 npm run dev
```

Log in with a demo account (password `password`): `admin@taskmanager.test`,
`pm@taskmanager.test`, or `employee@taskmanager.test`.

## Build

```bash
npm run build        # static output in dist/
npm run preview      # preview the production build
```

For a deployed build, set `VITE_API_URL` to the API origin (e.g.
`https://api.example.com/api`) at build time.

## Structure

| Path | Purpose |
|---|---|
| `src/lib/api.js` | Axios instance, token storage, 401 handling |
| `src/hooks/api.js` | React Query hooks for every resource |
| `src/context/` | Auth + theme (dark mode) providers |
| `src/components/RouteGuards.jsx` | `ProtectedRoute` / role gating |
| `src/components/ui/` | Reusable primitives (Button, Card, Modal, …) |
| `src/components/layout/` | Sidebar, topbar, notification bell |
| `src/components/forms/` | Project / Task / User form modals |
| `src/components/KanbanBoard.jsx` | Drag-and-drop board |
| `src/components/worklog/` | Work-log composer + thread card |
| `src/pages/` | Route pages (Dashboard, Projects, Tasks, …) |
