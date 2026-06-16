import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, UserPlus, History, Clock, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  useTask,
  useTaskWorkLogs,
  useTaskTimeline,
  useTaskMutations,
  useEmployeeOptions,
} from '../hooks/api'
import { useAuth } from '../context/AuthContext'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState, Avatar } from '../components/ui/Misc'
import { StatusBadge, PriorityBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import { Select } from '../components/ui/Field'
import TaskFormModal from '../components/forms/TaskFormModal'
import WorkLogComposer from '../components/worklog/WorkLogComposer'
import WorkLogCard from '../components/worklog/WorkLogCard'
import { TASK_STATUSES } from '../lib/constants'
import { fmtDateTime, fmtRelative, humanize, isOverdue } from '../lib/format'

export default function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin, isManager, isEmployee } = useAuth()
  const { data: task, isLoading, isError } = useTask(id)
  const { data: logData } = useTaskWorkLogs(id)
  const { data: timeline } = useTaskTimeline(id)
  const { data: employees = [] } = useEmployeeOptions()
  const { setStatus, assign, remove } = useTaskMutations()

  const [editing, setEditing] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [assignee, setAssignee] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [tab, setTab] = useState('logs')

  if (isLoading) return <LoadingBlock />
  if (isError || !task) return <ErrorBlock message="Task not found." />

  const canManage = isAdmin || isManager
  const isAssignee = task.assignee?.id === user?.id
  const canChangeStatus = canManage || isAssignee
  const canLog = isEmployee && isAssignee
  const overdue = isOverdue(task.deadline) && task.status !== 'completed'
  const logs = logData?.data || []

  const onStatus = (e) => {
    setStatus.mutate(
      { id: task.id, status: e.target.value },
      { onSuccess: () => toast.success('Status updated'), onError: () => toast.error('Not allowed') },
    )
  }
  const onAssign = async () => {
    if (!assignee) return
    await assign.mutateAsync({ id: task.id, assignee_id: assignee })
    toast.success('Task assigned')
    setAssignOpen(false)
    setAssignee('')
  }
  const onDelete = async () => {
    await remove.mutateAsync(task.id)
    toast.success('Task deleted')
    navigate('/tasks')
  }

  return (
    <div>
      <Link to="/tasks" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600">
        <ArrowLeft size={16} /> Back to tasks
      </Link>

      <PageHeader
        title={task.title}
        subtitle={
          <Link to={`/projects/${task.project_id}`} className="hover:text-indigo-600">
            {task.project?.name}
          </Link>
        }
        actions={
          <div className="flex gap-2">
            {canManage && <Button icon={UserPlus} variant="secondary" onClick={() => setAssignOpen(true)}>Assign</Button>}
            {canManage && <Button icon={Pencil} variant="secondary" onClick={() => setEditing(true)}>Edit</Button>}
            {canManage && <Button icon={Trash2} variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button>}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Left: details */}
        <Card className="p-5 lg:col-span-1">
          {overdue && (
            <div className="mb-3 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertTriangle size={16} /> This task is overdue
            </div>
          )}
          <dl className="space-y-3 text-sm">
            <Row label="Status">
              {canChangeStatus ? (
                <select
                  value={task.status}
                  onChange={onStatus}
                  className="rounded-md border-0 bg-slate-100 px-2 py-1 text-xs font-medium ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:ring-slate-600"
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>{humanize(s)}</option>
                  ))}
                </select>
              ) : (
                <StatusBadge status={task.status} />
              )}
            </Row>
            <Row label="Priority"><PriorityBadge priority={task.priority} /></Row>
            <Row label="Assignee">
              {task.assignee ? (
                <span className="flex items-center gap-2"><Avatar name={task.assignee.name} size={24} /> {task.assignee.name}</span>
              ) : '—'}
            </Row>
            <Row label="Deadline">
              <span className={overdue ? 'text-rose-500' : ''}>{fmtDateTime(task.deadline)}</span>
            </Row>
            <Row label="Estimated"><span className="inline-flex items-center gap-1"><Clock size={13} /> {task.estimated_hours ?? '—'}h</span></Row>
            <Row label="Created by">{task.creator?.name || '—'}</Row>
          </dl>
          {task.description && (
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="mb-1 text-xs font-medium uppercase text-slate-400">Description</p>
              <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{task.description}</p>
            </div>
          )}
        </Card>

        {/* Right: tabs */}
        <div className="lg:col-span-2">
          <div className="mb-4 flex gap-1 border-b border-slate-200 dark:border-slate-800">
            <TabBtn active={tab === 'logs'} onClick={() => setTab('logs')}>Work Logs ({logs.length})</TabBtn>
            <TabBtn active={tab === 'timeline'} onClick={() => setTab('timeline')}>
              <History size={14} className="mr-1 inline" /> Timeline
            </TabBtn>
          </div>

          {tab === 'logs' ? (
            <div className="space-y-3">
              {canLog && <WorkLogComposer taskId={task.id} />}
              {logs.length === 0 ? (
                <EmptyState title="No work logged yet." hint={canLog ? 'Submit your first log above.' : undefined} />
              ) : (
                logs.map((log) => <WorkLogCard key={log.id} log={log} />)
              )}
            </div>
          ) : (
            <Card className="p-5">
              {(timeline?.data || []).length === 0 ? (
                <EmptyState title="No history yet." />
              ) : (
                <ol className="relative space-y-4 border-l border-slate-200 pl-5 dark:border-slate-700">
                  {timeline.data.map((ev) => (
                    <li key={ev.id} className="relative">
                      <span className="absolute -left-[22px] top-1 h-3 w-3 rounded-full border-2 border-white bg-indigo-500 dark:border-slate-900" />
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {humanize(ev.action)}
                        {ev.description && <span className="font-normal text-slate-500"> — {ev.description}</span>}
                      </p>
                      <p className="text-xs text-slate-400">
                        {ev.user?.name || 'System'} · {fmtRelative(ev.created_at)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}
        </div>
      </div>

      {editing && <TaskFormModal open task={task} onClose={() => setEditing(false)} />}

      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign task"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>Cancel</Button>
            <Button onClick={onAssign} loading={assign.isPending}>Assign</Button>
          </>
        }
      >
        <Select label="Employee" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
          <option value="">Select employee…</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </Select>
      </Modal>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete task?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Cancel</Button>
            <Button variant="danger" onClick={onDelete} loading={remove.isPending}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">This task will be removed (soft delete).</p>
      </Modal>
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-400">{label}</dt>
      <dd className="text-right font-medium text-slate-700 dark:text-slate-200">{children}</dd>
    </div>
  )
}

function TabBtn({ active, children, ...props }) {
  return (
    <button
      className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
        active
          ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
          : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
      }`}
      {...props}
    >
      {children}
    </button>
  )
}
