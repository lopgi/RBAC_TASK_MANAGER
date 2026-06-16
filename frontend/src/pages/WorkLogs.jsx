import { useState } from 'react'
import { FileClock } from 'lucide-react'
import { useWorkLogs } from '../hooks/api'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState } from '../components/ui/Misc'
import { Input } from '../components/ui/Field'
import Pagination from '../components/ui/Pagination'
import WorkLogCard from '../components/worklog/WorkLogCard'

export default function WorkLogs() {
  const [filters, setFilters] = useState({ date_from: '', date_to: '', page: 1 })
  const { data, isLoading, isError } = useWorkLogs(filters)

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }))
  const logs = data?.data || []

  return (
    <div>
      <PageHeader title="Work Logs" subtitle="Activity logs and conversation threads." />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="w-44">
          <Input type="date" label="From" value={filters.date_from} onChange={(e) => setFilter('date_from', e.target.value)} />
        </div>
        <div className="w-44">
          <Input type="date" label="To" value={filters.date_to} onChange={(e) => setFilter('date_to', e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorBlock />
      ) : logs.length === 0 ? (
        <EmptyState icon={FileClock} title="No work logs found" />
      ) : (
        <>
          <div className="space-y-3">
            {logs.map((log) => (
              <WorkLogCard key={log.id} log={log} />
            ))}
          </div>
          <Pagination meta={data?.meta} onPage={(p) => setFilter('page', p)} />
        </>
      )}
    </div>
  )
}
