import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Textarea, Select } from '../ui/Field'
import { useTaskMutations, useEmployeeOptions, useProjects } from '../../hooks/api'
import { apiError } from '../../lib/api'
import { TASK_PRIORITIES, TASK_STATUSES } from '../../lib/constants'
import { humanize } from '../../lib/format'

export default function TaskFormModal({ open, onClose, task, projectId }) {
  const editing = !!task
  const { create, update } = useTaskMutations()
  const { data: employees = [] } = useEmployeeOptions()
  const { data: projectData } = useProjects({ per_page: 100 })
  const projects = projectData?.data || []
  const [errors, setErrors] = useState({})

  const [form, setForm] = useState({
    project_id: task?.project_id || projectId || '',
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'todo',
    deadline: task?.deadline ? task.deadline.slice(0, 16) : '',
    estimated_hours: task?.estimated_hours || '',
    assignee_id: task?.assignee?.id || '',
  })

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setErrors({})
    try {
      if (editing) {
        const { project_id, assignee_id, ...payload } = form
        await update.mutateAsync({ id: task.id, ...payload })
        toast.success('Task updated')
      } else {
        const payload = { ...form }
        if (!payload.assignee_id) delete payload.assignee_id
        if (!payload.estimated_hours) delete payload.estimated_hours
        if (!payload.deadline) delete payload.deadline
        await create.mutateAsync(payload)
        toast.success('Task created')
      }
      onClose()
    } catch (err) {
      setErrors(err?.response?.data?.errors || {})
      toast.error(apiError(err, 'Could not save task'))
    }
  }

  const loading = create.isPending || update.isPending

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit task' : 'New task'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onSubmit} loading={loading}>{editing ? 'Save' : 'Create'}</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {!editing && !projectId && (
          <Select label="Project" required value={form.project_id} onChange={set('project_id')} error={errors.project_id?.[0]}>
            <option value="">Select project…</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
        )}
        <Input label="Title" required value={form.title} onChange={set('title')} error={errors.title?.[0]} />
        <Textarea label="Description" rows={3} value={form.description} onChange={set('description')} error={errors.description?.[0]} />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Priority" value={form.priority} onChange={set('priority')} error={errors.priority?.[0]}>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>{humanize(p)}</option>
            ))}
          </Select>
          <Select label="Status" value={form.status} onChange={set('status')} error={errors.status?.[0]}>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>{humanize(s)}</option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Deadline" type="datetime-local" value={form.deadline} onChange={set('deadline')} error={errors.deadline?.[0]} />
          <Input label="Estimated hours" type="number" step="0.5" min="0" value={form.estimated_hours} onChange={set('estimated_hours')} error={errors.estimated_hours?.[0]} />
        </div>
        {!editing && (
          <Select label="Assign to (optional)" value={form.assignee_id} onChange={set('assignee_id')} error={errors.assignee_id?.[0]}>
            <option value="">Unassigned</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.name}</option>
            ))}
          </Select>
        )}
      </form>
    </Modal>
  )
}
