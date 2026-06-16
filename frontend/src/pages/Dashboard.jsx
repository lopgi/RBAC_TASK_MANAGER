import { Link } from 'react-router-dom'
import {
  FolderKanban,
  ListChecks,
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Timer,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { useDashboard } from '../hooks/api'
import { Stat, LoadingBlock, ErrorBlock, Avatar } from '../components/ui/Misc'
import Card from '../components/ui/Card'
import StatusPie from '../components/StatusPie'
import { StatusBadge, PriorityBadge } from '../components/ui/Badge'
import { ROLES } from '../lib/constants'
import { fmtDateTime, fmtRelative, humanize } from '../lib/format'

export default function Dashboard() {
  const { user, role } = useAuth()
  const { data, isLoading, isError } = useDashboard()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      {/* Hero greeting */}
      <div className="glass relative overflow-hidden rounded-2xl p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">{ROLES[role] || humanize(role)} workspace</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {greeting}, {user?.name?.split(' ')[0] || ''} 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here's what's happening across your work today.</p>
          </div>
          <div className="hidden sm:block">
            <Avatar name={user?.name} size={56} />
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorBlock message="Could not load the dashboard." />
      ) : data?.role === 'admin' ? (
        <AdminDashboard d={data} />
      ) : data?.role === 'project_manager' ? (
        <ManagerDashboard d={data} />
      ) : (
        <EmployeeDashboard d={data} />
      )}
    </div>
  )
}

function ChartCard({ title, children }) {
  return (
    <Card className="p-6">
      <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
      {children}
    </Card>
  )
}

function AdminDashboard({ d }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Projects" value={d.totals.projects} icon={FolderKanban} accent="indigo" />
        <Stat label="Tasks" value={d.totals.tasks} icon={ListChecks} accent="sky" />
        <Stat label="Active Employees" value={d.totals.active_employees} icon={Users} accent="emerald" />
        <Stat label="Overdue" value={d.totals.overdue_tasks} icon={AlertTriangle} accent="rose" />
        <Stat label="Completed" value={d.totals.completed_tasks} icon={CheckCircle2} accent="emerald" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Tasks by status">
          <StatusPie data={d.tasks_by_status} />
        </ChartCard>
        <ChartCard title="Overall progress">
          <ProgressOverview overview={d.progress_overview} />
          <div className="mt-4">
            <StatusPie data={d.projects_by_status} />
          </div>
        </ChartCard>
      </div>
    </div>
  )
}

function ManagerDashboard({ d }) {
  const productivity = (d.employee_productivity || []).map((e) => ({
    name: e.name.split(' ')[0],
    Assigned: e.assigned,
    Completed: e.completed,
  }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Managed Projects" value={d.totals.managed_projects} icon={FolderKanban} accent="indigo" />
        <Stat label="Active Tasks" value={d.totals.active_tasks} icon={ListChecks} accent="sky" />
        <Stat label="Overdue" value={d.totals.overdue_tasks} icon={AlertTriangle} accent="rose" />
        <Stat label="Completed" value={d.totals.completed_tasks} icon={CheckCircle2} accent="emerald" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Tasks by status">
          <StatusPie data={d.tasks_by_status} />
        </ChartCard>
        <ChartCard title="Employee productivity">
          {productivity.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">No assignments yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={productivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', fontSize: 12 }} />
                <Bar dataKey="Assigned" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <Card className="p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
          <Clock size={16} /> Upcoming deadlines (next 7 days)
        </h3>
        <DeadlineList tasks={d.upcoming_deadlines} />
      </Card>
    </div>
  )
}

function EmployeeDashboard({ d }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Assigned Tasks" value={d.totals.assigned_tasks} icon={ListChecks} accent="indigo" />
        <Stat label="Due Soon (48h)" value={d.totals.due_soon} icon={Timer} accent="amber" />
        <Stat label="Completed" value={d.totals.completed_tasks} icon={CheckCircle2} accent="emerald" />
        <Stat label="Hours Logged" value={d.totals.hours_logged} icon={Clock} accent="sky" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="My tasks by status">
          <StatusPie data={d.tasks_by_status} />
        </ChartCard>
        <Card className="p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Timer size={16} /> Due soon
          </h3>
          <DeadlineList tasks={d.tasks_due_soon} />
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Recent activity logs</h3>
        {(d.recent_logs || []).length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No work logged yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {d.recent_logs.map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate text-slate-700 dark:text-slate-200">{log.description}</p>
                  <p className="text-xs text-slate-400">{log.task?.title} · {fmtRelative(log.logged_at)}</p>
                </div>
                <span className="shrink-0 font-medium text-slate-500 dark:text-slate-400">{log.hours_worked}h</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function ProgressOverview({ overview }) {
  const pct = overview?.completion_rate || 0
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-500 dark:text-slate-400">Task completion</span>
        <span className="font-semibold text-slate-800 dark:text-slate-100">{pct}%</span>
      </div>
      <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {overview?.completed} of {overview?.total} tasks completed
      </p>
    </div>
  )
}

function DeadlineList({ tasks }) {
  if (!tasks || tasks.length === 0)
    return <p className="py-6 text-center text-sm text-slate-400">Nothing on the horizon.</p>
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {tasks.map((t) => (
        <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
          <Link to={`/tasks/${t.id}`} className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 hover:text-indigo-600 dark:text-slate-200">
            {t.title}
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <PriorityBadge priority={t.priority} />
            <StatusBadge status={t.status} />
            <span className="hidden text-xs text-slate-400 sm:inline">{fmtDateTime(t.deadline)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
