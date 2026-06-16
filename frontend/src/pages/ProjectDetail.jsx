import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Pencil, Archive, Trash2, ArrowLeft, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useProject, useProjectMutations, useTasks, useProjectReport } from '../hooks/api'
import { useAuth } from '../context/AuthContext'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState, Avatar, Stat } from '../components/ui/Misc'
import { StatusBadge, PriorityBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import ProjectFormModal from '../components/forms/ProjectFormModal'
import TaskFormModal from '../components/forms/TaskFormModal'
import { fmtDate, fmtDateTime } from '../lib/format'

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin, isManager } = useAuth()
  const { data: project, isLoading, isError } = useProject(id)
  const { data: report } = useProjectReport(id)
  const { data: taskData } = useTasks({ project_id: id, per_page: 50 })
  const { archive, remove } = useProjectMutations()

  const [editing, setEditing] = useState(false)
  const [addingTask, setAddingTask] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (isLoading) return <LoadingBlock />
  if (isError || !project) return <ErrorBlock message="Project not found." />

  const canEdit = isAdmin || isManager
  const tasks = taskData?.data || []

  const onArchive = async () => {
    await archive.mutateAsync(project.id)
    toast.success('Project archived')
  }
  const onDelete = async () => {
    await remove.mutateAsync(project.id)
    toast.success('Project deleted')
    navigate('/projects')
  }

  return (
    <div>
      <Link to="/projects" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600">
        <ArrowLeft size={16} /> Back to projects
      </Link>

      <PageHeader
        title={project.name}
        subtitle={project.description}
        actions={
          <div className="flex gap-2">
            {(isAdmin || isManager) && <Button icon={Plus} variant="secondary" onClick={() => setAddingTask(true)}>Add Task</Button>}
            {canEdit && <Button icon={Pencil} variant="secondary" onClick={() => setEditing(true)}>Edit</Button>}
            {canEdit && project.status !== 'archived' && (
              <Button icon={Archive} variant="secondary" onClick={onArchive} loading={archive.isPending}>Archive</Button>
            )}
            {isAdmin && <Button icon={Trash2} variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button>}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="p-5 lg:col-span-1">
          <dl className="space-y-3 text-sm">
            <Row label="Status"><StatusBadge status={project.status} /></Row>
            <Row label="Manager">
              <span className="flex items-center gap-2">
                <Avatar name={project.manager?.name} size={24} /> {project.manager?.name || '—'}
              </span>
            </Row>
            <Row label="Start">{fmtDate(project.start_date)}</Row>
            <Row label="End">{fmtDate(project.end_date)}</Row>
            <Row label="Created by">{project.creator?.name || '—'}</Row>
          </dl>
        </Card>

        <div className="lg:col-span-3">
          {report && (
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Completion" value={`${report.completion_percentage}%`} accent="emerald" />
              <Stat label="Total Tasks" value={report.total_tasks} accent="indigo" />
              <Stat label="Completed" value={report.completed_tasks} accent="sky" />
              <Stat label="Hours Logged" value={report.total_hours_logged} accent="amber" />
            </div>
          )}

          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Tasks</h3>
            {tasks.length === 0 ? (
              <EmptyState title="No tasks in this project yet." />
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {tasks.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link to={`/tasks/${t.id}`} className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 hover:text-indigo-600 dark:text-slate-200">
                      {t.title}
                    </Link>
                    <div className="flex shrink-0 items-center gap-2">
                      {t.assignee && <Avatar name={t.assignee.name} size={24} />}
                      <PriorityBadge priority={t.priority} />
                      <StatusBadge status={t.status} />
                      <span className="hidden text-xs text-slate-400 md:inline">{fmtDateTime(t.deadline)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {editing && <ProjectFormModal open project={project} onClose={() => setEditing(false)} />}
      {addingTask && <TaskFormModal open projectId={project.id} onClose={() => setAddingTask(false)} />}

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete project?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Cancel</Button>
            <Button variant="danger" onClick={onDelete} loading={remove.isPending}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will archive the project and its tasks (soft delete). This cannot be undone from the UI.
        </p>
      </Modal>
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-700 dark:text-slate-200">{children}</dd>
    </div>
  )
}
