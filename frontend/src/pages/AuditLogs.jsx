import { useState } from 'react'
import { ScrollText } from 'lucide-react'
import { useAuditLogs } from '../hooks/api'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState, Avatar } from '../components/ui/Misc'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import { Input, Select } from '../components/ui/Field'
import Pagination from '../components/ui/Pagination'
import { fmtDateTime, humanize } from '../lib/format'

const ACTIONS = ['login', 'logout', 'created', 'updated', 'deleted', 'assigned', 'status_changed', 'archived', 'log_submitted', 'log_reply', 'password_reset']
const ENTITIES = ['Project', 'Task', 'WorkLog', 'User']

const ACTION_COLOR = {
  login: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  created: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  updated: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  deleted: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  assigned: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
  status_changed: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
}

export default function AuditLogs() {
  const [filters, setFilters] = useState({ action: '', entity_type: '', date_from: '', date_to: '', page: 1 })
  const { data, isLoading, isError } = useAuditLogs(filters)
  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }))
  const logs = data?.data || []

  return (
    <div>
      <PageHeader title="Audit Log" subtitle="Immutable record of every action in the system." />

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <Select value={filters.action} onChange={(e) => setFilter('action', e.target.value)}>
          <option value="">All actions</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>{humanize(a)}</option>
          ))}
        </Select>
        <Select value={filters.entity_type} onChange={(e) => setFilter('entity_type', e.target.value)}>
          <option value="">All entities</option>
          {ENTITIES.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </Select>
        <Input type="date" value={filters.date_from} onChange={(e) => setFilter('date_from', e.target.value)} />
        <Input type="date" value={filters.date_to} onChange={(e) => setFilter('date_to', e.target.value)} />
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorBlock />
      ) : logs.length === 0 ? (
        <EmptyState icon={ScrollText} title="No audit entries found" />
      ) : (
        <>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Entity</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                  <th className="px-4 py-3 font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((log) => (
                  <tr key={log.id} className="align-top hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <Avatar name={log.user?.name || 'System'} size={26} />
                        <span className="text-slate-700 dark:text-slate-200">{log.user?.name || 'System'}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={ACTION_COLOR[log.action] || 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}>
                        {humanize(log.action)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {log.entity_type ? `${log.entity_type} #${log.entity_id}` : '—'}
                    </td>
                    <td className="px-4 py-3 max-w-xs text-slate-500 dark:text-slate-400">
                      <p className="truncate">{log.description || '—'}</p>
                      {(log.old_values || log.new_values) && (
                        <details className="mt-1">
                          <summary className="cursor-pointer text-xs text-indigo-500">changes</summary>
                          <pre className="mt-1 overflow-x-auto rounded bg-slate-100 p-2 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
{JSON.stringify({ old: log.old_values, new: log.new_values }, null, 2)}
                          </pre>
                        </details>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{fmtDateTime(log.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={data?.meta} onPage={(p) => setFilter('page', p)} />
        </>
      )}
    </div>
  )
}
