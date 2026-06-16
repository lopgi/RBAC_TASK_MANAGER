// Mirrors the backend enums so the UI can render labels, colors and selects.

export const ROLES = {
  admin: 'Admin',
  project_manager: 'Project Manager',
  employee: 'Employee',
}

export const PROJECT_STATUSES = ['planning', 'active', 'completed', 'archived']

export const TASK_STATUSES = ['todo', 'in_progress', 'in_review', 'completed', 'blocked']

export const TASK_PRIORITIES = ['low', 'medium', 'high', 'critical']

// Ordered columns for the Kanban board.
export const KANBAN_COLUMNS = ['todo', 'in_progress', 'in_review', 'blocked', 'completed']

export const STATUS_COLORS = {
  // project
  planning: 'bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200',
  active: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  archived: 'bg-zinc-200 text-zinc-600 dark:bg-zinc-700/40 dark:text-zinc-300',
  // task
  todo: 'bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200',
  in_progress: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  in_review: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
  blocked: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
}

export const PRIORITY_COLORS = {
  low: 'bg-slate-100 text-slate-600 dark:bg-slate-700/40 dark:text-slate-300',
  medium: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
  critical: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
}

// Recharts palette (status order matches dashboards).
export const CHART_COLORS = ['#64748b', '#f59e0b', '#8b5cf6', '#10b981', '#f43f5e']
