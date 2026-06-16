import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FolderKanban, Search } from 'lucide-react'
import { useProjects } from '../hooks/api'
import { useAuth } from '../context/AuthContext'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState, Avatar } from '../components/ui/Misc'
import { StatusBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { Select } from '../components/ui/Field'
import Pagination from '../components/ui/Pagination'
import ProjectFormModal from '../components/forms/ProjectFormModal'
import { PROJECT_STATUSES } from '../lib/constants'
import { humanize } from '../lib/format'

export default function Projects() {
  const { isAdmin } = useAuth()
  const [filters, setFilters] = useState({ status: '', q: '', page: 1 })
  const [creating, setCreating] = useState(false)
  const { data, isLoading, isError } = useProjects(filters)

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }))
  const projects = data?.data || []

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="Browse and manage projects."
        actions={isAdmin && <Button icon={Plus} onClick={() => setCreating(true)}>New Project</Button>}
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search projects…"
            className="w-full rounded-lg border-0 py-2 pl-9 pr-3 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:ring-slate-600"
          />
        </div>
        <div className="w-44">
          <Select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>{humanize(s)}</option>
            ))}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorBlock />
      ) : projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects found" hint="Try adjusting your filters." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`}>
                <Card className="h-full p-5 transition hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-500/50">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100">{p.name}</h3>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                    {p.description || 'No description.'}
                  </p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Progress</span>
                      <span>{p.progress ?? 0}%</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div className="h-full rounded-full bg-indigo-500" style={{ width: `${p.progress ?? 0}%` }} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar name={p.manager?.name} size={28} />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {p.manager?.name || 'Unassigned'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{p.tasks_count ?? 0} tasks</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          <Pagination meta={data?.meta} onPage={(p) => setFilter('page', p)} />
        </>
      )}

      {creating && <ProjectFormModal open onClose={() => setCreating(false)} />}
    </div>
  )
}
