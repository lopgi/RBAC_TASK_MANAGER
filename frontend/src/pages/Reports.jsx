import { useState } from 'react'
import { BarChart3, FolderKanban, User } from 'lucide-react'
import { useProjects, useEmployeeOptions, useProjectReport, useEmployeeReport } from '../hooks/api'
import { PageHeader, Stat, LoadingBlock } from '../components/ui/Misc'
import Card from '../components/ui/Card'
import { Select } from '../components/ui/Field'
import StatusPie from '../components/StatusPie'

export default function Reports() {
  const [tab, setTab] = useState('project')

  return (
    <div>
      <PageHeader title="Reports" subtitle="Project completion and employee productivity." />

      <div className="mb-5 flex gap-1 border-b border-slate-200 dark:border-slate-800">
        <TabBtn active={tab === 'project'} onClick={() => setTab('project')} icon={FolderKanban}>Project Report</TabBtn>
        <TabBtn active={tab === 'employee'} onClick={() => setTab('employee')} icon={User}>Employee Report</TabBtn>
      </div>

      {tab === 'project' ? <ProjectReport /> : <EmployeeReport />}
    </div>
  )
}

function ProjectReport() {
  const { data: projectData } = useProjects({ per_page: 100 })
  const projects = projectData?.data || []
  const [projectId, setProjectId] = useState('')
  const { data: report, isLoading } = useProjectReport(projectId)

  return (
    <div>
      <div className="mb-5 max-w-sm">
        <Select label="Select project" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          <option value="">Choose a project…</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </Select>
      </div>

      {!projectId ? (
        <Placeholder text="Pick a project to see its report." />
      ) : isLoading ? (
        <LoadingBlock />
      ) : report ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Stat label="Completion" value={`${report.completion_percentage}%`} accent="emerald" />
            <Stat label="Total Tasks" value={report.total_tasks} accent="indigo" />
            <Stat label="Completed" value={report.completed_tasks} accent="sky" />
            <Stat label="Pending" value={report.pending_tasks} accent="amber" />
            <Stat label="Overdue" value={report.overdue_tasks} accent="rose" />
          </div>
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Tasks by status</h3>
            <StatusPie data={report.tasks_by_status} />
            <p className="mt-3 text-center text-sm text-slate-500">
              Total hours logged: <span className="font-semibold">{report.total_hours_logged}h</span>
            </p>
          </Card>
        </div>
      ) : null}
    </div>
  )
}

function EmployeeReport() {
  const { data: employees = [] } = useEmployeeOptions()
  const [employeeId, setEmployeeId] = useState('')
  const { data: report, isLoading } = useEmployeeReport(employeeId)

  return (
    <div>
      <div className="mb-5 max-w-sm">
        <Select label="Select employee" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
          <option value="">Choose an employee…</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </Select>
      </div>

      {!employeeId ? (
        <Placeholder text="Pick an employee to see their report." />
      ) : isLoading ? (
        <LoadingBlock />
      ) : report ? (
        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">{report.employee?.name}</p>
            <p className="text-sm text-slate-400">{report.employee?.email}</p>
          </Card>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Stat label="Assigned Tasks" value={report.assigned_tasks} accent="indigo" />
            <Stat label="Completed" value={report.completed_tasks} accent="emerald" />
            <Stat label="Pending" value={report.pending_tasks} accent="amber" />
            <Stat label="Overdue" value={report.overdue_tasks} accent="rose" />
            <Stat label="Completion" value={`${report.completion_percentage}%`} accent="sky" />
            <Stat label="Hours Logged" value={report.total_hours_logged} accent="indigo" />
          </div>
          <Card className="p-5 text-sm text-slate-600 dark:text-slate-300">
            Average completion time:{' '}
            <span className="font-semibold">
              {report.avg_completion_hours != null ? `${report.avg_completion_hours}h` : 'N/A'}
            </span>
          </Card>
        </div>
      ) : null}
    </div>
  )
}

function Placeholder({ text }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-16 text-slate-400 dark:border-slate-700">
      <BarChart3 size={32} className="mb-2" />
      <p className="text-sm">{text}</p>
    </div>
  )
}

function TabBtn({ active, children, icon: Icon, ...props }) {
  return (
    <button
      className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium ${
        active
          ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
          : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
      }`}
      {...props}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  )
}
