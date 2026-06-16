import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Select } from '../ui/Field'
import { useUserMutations, useRoles } from '../../hooks/api'
import { apiError } from '../../lib/api'

export default function UserFormModal({ open, onClose, user }) {
  const editing = !!user
  const { create, update } = useUserMutations()
  const { data: roles = [] } = useRoles()
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    password_confirmation: '',
    role_id: user?.role?.id || '',
    phone: user?.phone || '',
    is_active: user?.is_active ?? true,
  })

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setErrors({})
    const payload = { ...form }
    if (editing && !payload.password) {
      delete payload.password
      delete payload.password_confirmation
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: user.id, ...payload })
        toast.success('User updated')
      } else {
        await create.mutateAsync(payload)
        toast.success('User created')
      }
      onClose()
    } catch (err) {
      setErrors(err?.response?.data?.errors || {})
      toast.error(apiError(err, 'Could not save user'))
    }
  }

  const loading = create.isPending || update.isPending

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit user' : 'New user'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onSubmit} loading={loading}>{editing ? 'Save' : 'Create'}</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Name" required value={form.name} onChange={set('name')} error={errors.name?.[0]} />
        <Input label="Email" type="email" required value={form.email} onChange={set('email')} error={errors.email?.[0]} />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Role" required value={form.role_id} onChange={set('role_id')} error={errors.role_id?.[0]}>
            <option value="">Select role…</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </Select>
          <Input label="Phone" value={form.phone} onChange={set('phone')} error={errors.phone?.[0]} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={editing ? 'New password (optional)' : 'Password'}
            type="password"
            required={!editing}
            value={form.password}
            onChange={set('password')}
            error={errors.password?.[0]}
          />
          <Input
            label="Confirm password"
            type="password"
            required={!editing && !!form.password}
            value={form.password_confirmation}
            onChange={set('password_confirmation')}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Active account
        </label>
      </form>
    </Modal>
  )
}
