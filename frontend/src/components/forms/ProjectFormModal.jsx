import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Textarea, Select } from '../ui/Field'
import { useProjectMutations, usePmOptions } from '../../hooks/api'
import { useAuth } from '../../context/AuthContext'
import { apiError } from '../../lib/api'
import { PROJECT_STATUSES } from '../../lib/constants'
import { humanize } from '../../lib/format'

export default function ProjectFormModal({ open, onClose, project }) {
  const editing = !!project
  const { isAdmin } = useAuth()
  const { create, update } = useProjectMutations()
  const { data: pms = [] } = usePmOptions()
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    name: project?.name || '',
    description: project?.description || '',
    start_date: project?.start_date || '',
    end_date: project?.end_date || '',
    status: project?.status || 'planning',
    manager_id: project?.manager_id || '',
  })

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setErrors({})
    const payload = { ...form }
    // PMs cannot change ownership on edit.
    if (editing && !isAdmin) delete payload.manager_id

    try {
      if (editing) {
        await update.mutateAsync({ id: project.id, ...payload })
        toast.success('Project updated')
      } else {
        await create.mutateAsync(payload)
        toast.success('Project created')
      }
      onClose()
    } catch (err) {
      setErrors(err?.response?.data?.errors || {})
      toast.error(apiError(err, 'Could not save project'))
    }
  }

  const loading = create.isPending || update.isPending
  const canPickManager = isAdmin && (!editing || isAdmin)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit project' : 'New project'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onSubmit} loading={loading}>{editing ? 'Save' : 'Create'}</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Name" required value={form.name} onChange={set('name')} error={errors.name?.[0]} />
        <Textarea label="Description" value={form.description} onChange={set('description')} error={errors.description?.[0]} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Start date" type="date" value={form.start_date || ''} onChange={set('start_date')} error={errors.start_date?.[0]} />
          <Input label="End date" type="date" value={form.end_date || ''} onChange={set('end_date')} error={errors.end_date?.[0]} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Status" value={form.status} onChange={set('status')} error={errors.status?.[0]}>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>{humanize(s)}</option>
            ))}
          </Select>
          {canPickManager && (
            <Select label="Manager" required value={form.manager_id} onChange={set('manager_id')} error={errors.manager_id?.[0]}>
              <option value="">Select manager…</option>
              {pms.map((pm) => (
                <option key={pm.id} value={pm.id}>{pm.name}</option>
              ))}
            </Select>
          )}
        </div>
      </form>
    </Modal>
  )
}
