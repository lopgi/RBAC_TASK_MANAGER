import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, LayoutGrid, List, ListChecks } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTasks, useTaskMutations } from '../hooks/api'
import { useAuth } from '../context/AuthContext'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState, Avatar } from '../components/ui/Misc'
import { StatusBadge, PriorityBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { Select } from '../components/ui/Field'
import Pagination from '../components/ui/Pagination'
import TaskFormModal from '../components/forms/TaskFormModal'
import KanbanBoard from '../components/KanbanBoard'
import { TASK_PRIORITIES, TASK_STATUSES } from '../lib/constants'
import { fmtDateTime, humanize, isOverdue } from '../lib/format'

export default function Tasks() {
  const { isAdmin, isManager } = useAuth()
  const [view, setView] = useState('board')
  const [filters, setFilters] = useState({ status: '', priority: '', q: '', page: 1 })
  const [creating, setCreating] = useState(false)
  const { setStatus } = useTaskMutations()

  // Board view needs all tasks at once; list view paginates.
  const query = view === 'board' ? { ...filters, status: '', per_page: 200 } : filters
  const { data, isLoading, isError } = useTasks(query)

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }))
  const tasks = data?.data || []
  const canCreate = isAdmin || isManager

  const onMove = (taskId, status) => {
    setStatus.mutate(
      { id: taskId, status },
      {
        onSuccess: () => toast.success(`Moved to ${humanize(status)}`),
        onError: () => toast.error('Not allowed to move this task'),
      },
    )
  }

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle="Track and manage work across projects."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
              <button
                onClick={() => setView('board')}
                className={`rounded-md p-1.5 ${view === 'board' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' : 'text-slate-400'}`}
                title="Board view"
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setView('list')}
                className={`rounded-md p-1.5 ${view === 'list' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' : 'text-slate-400'}`}
                title="List view"
              >
                <List size={18} />
              </button>
            </div>
            {canCreate && <Button icon={Plus} onClick={() => setCreating(true)}>New Task</Button>}
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-48 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search tasks…"
            className="w-full rounded-lg border-0 py-2 pl-9 pr-3 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:ring-slate-600"
          />
        </div>
        {view === 'list' && (
          <div className="w-40">
            <Select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
              <option value="">All statuses</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>{humanize(s)}</option>
              ))}
            </Select>
          </div>
        )}
        <div className="w-40">
          <Select value={filters.priority} onChange={(e) => setFilter('priority', e.target.value)}>
            <option value="">All priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>{humanize(p)}</option>
            ))}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorBlock />
      ) : tasks.length === 0 ? (
        <EmptyState icon={ListChecks} title="No tasks found" hint="Adjust filters or create a task." />
      ) : view === 'board' ? (
        <KanbanBoard tasks={tasks} onMove={onMove} />
      ) : (
        <>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Task</th>
                  <th className="px-4 py-3 font-medium">Assignee</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {tasks.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <Link to={`/tasks/${t.id}`} className="font-medium text-slate-800 hover:text-indigo-600 dark:text-slate-100">
                        {t.title}
                      </Link>
                      <p className="text-xs text-slate-400">{t.project?.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      {t.assignee ? (
                        <span className="flex items-center gap-2">
                          <Avatar name={t.assignee.name} size={24} />
                          <span className="text-slate-600 dark:text-slate-300">{t.assignee.name}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3"><PriorityBadge priority={t.priority} /></td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                    <td className={`px-4 py-3 text-xs ${isOverdue(t.deadline) && t.status !== 'completed' ? 'font-medium text-rose-500' : 'text-slate-500'}`}>
                      {fmtDateTime(t.deadline)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={data?.meta} onPage={(p) => setFilter('page', p)} />
        </>
      )}

      {creating && <TaskFormModal open onClose={() => setCreating(false)} />}
    </div>
  )
}
