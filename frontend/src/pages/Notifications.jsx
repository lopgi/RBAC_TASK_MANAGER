import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { useNotifications, useNotificationMutations } from '../hooks/api'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState } from '../components/ui/Misc'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import { fmtRelative } from '../lib/format'

export default function Notifications() {
  const [filters, setFilters] = useState({ unread: false, page: 1 })
  const { data, isLoading, isError } = useNotifications(filters)
  const { markRead, markAllRead } = useNotificationMutations()

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }))
  const items = data?.data || []

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Deadline reminders, assignments, and replies."
        actions={<Button icon={CheckCheck} variant="secondary" onClick={() => markAllRead.mutate()}>Mark all read</Button>}
      />

      <div className="mb-4 flex gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-slate-700" style={{ width: 'fit-content' }}>
        <button
          onClick={() => setFilter('unread', false)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${!filters.unread ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' : 'text-slate-500'}`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('unread', true)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${filters.unread ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' : 'text-slate-500'}`}
        >
          Unread
        </button>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorBlock />
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" hint="You're all caught up." />
      ) : (
        <>
          <Card className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((n) => (
              <div
                key={n.id}
                className={`flex items-start gap-3 p-4 ${n.is_read ? '' : 'bg-indigo-50/40 dark:bg-indigo-500/5'}`}
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.is_read ? 'bg-slate-300' : 'bg-indigo-500'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-slate-800 dark:text-slate-100">{n.title}</p>
                    <span className="shrink-0 text-xs text-slate-400">{fmtRelative(n.created_at)}</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{n.message}</p>
                  <div className="mt-1 flex items-center gap-3">
                    {n.task_id && (
                      <Link to={`/tasks/${n.task_id}`} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                        View task
                      </Link>
                    )}
                    {!n.is_read && (
                      <button onClick={() => markRead.mutate(n.id)} className="text-xs font-medium text-slate-400 hover:text-slate-600">
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </Card>
          <Pagination meta={data?.meta} onPage={(p) => setFilter('page', p)} />
        </>
      )}
    </div>
  )
}
