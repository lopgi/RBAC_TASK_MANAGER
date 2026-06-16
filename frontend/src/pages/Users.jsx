import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, Users as UsersIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { useUsers, useUserMutations } from '../hooks/api'
import { useAuth } from '../context/AuthContext'
import { PageHeader, LoadingBlock, ErrorBlock, EmptyState, Avatar } from '../components/ui/Misc'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import { Select } from '../components/ui/Field'
import Pagination from '../components/ui/Pagination'
import UserFormModal from '../components/forms/UserFormModal'
import { ROLES } from '../lib/constants'
import { fmtDate } from '../lib/format'

const ROLE_BADGE = {
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
  project_manager: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  employee: 'bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200',
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const [filters, setFilters] = useState({ role: '', q: '', page: 1 })
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const { data, isLoading, isError } = useUsers(filters)
  const { remove } = useUserMutations()

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }))
  const users = data?.data || []

  const onDelete = async () => {
    await remove.mutateAsync(confirmDelete.id)
    toast.success('User deleted')
    setConfirmDelete(null)
  }

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Manage accounts and roles."
        actions={<Button icon={Plus} onClick={() => setCreating(true)}>New User</Button>}
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-48 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search by name or email…"
            className="w-full rounded-lg border-0 py-2 pl-9 pr-3 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:ring-slate-600"
          />
        </div>
        <div className="w-48">
          <Select value={filters.role} onChange={(e) => setFilter('role', e.target.value)}>
            <option value="">All roles</option>
            {Object.entries(ROLES).map(([slug, label]) => (
              <option key={slug} value={slug}>{label}</option>
            ))}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorBlock />
      ) : users.length === 0 ? (
        <EmptyState icon={UsersIcon} title="No users found" />
      ) : (
        <>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Last login</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => {
                  const slug = u.role_slug || u.role?.slug
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} size={32} />
                          <div>
                            <p className="font-medium text-slate-800 dark:text-slate-100">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={ROLE_BADGE[slug]}>{ROLES[slug] || slug}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {u.is_active ? (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Active</Badge>
                        ) : (
                          <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">Inactive</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{u.last_login_at ? fmtDate(u.last_login_at) : 'Never'}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setEditing(u)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-700">
                            <Pencil size={16} />
                          </button>
                          {u.id !== me?.id && (
                            <button onClick={() => setConfirmDelete(u)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
          <Pagination meta={data?.meta} onPage={(p) => setFilter('page', p)} />
        </>
      )}

      {creating && <UserFormModal open onClose={() => setCreating(false)} />}
      {editing && <UserFormModal open user={editing} onClose={() => setEditing(null)} />}

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete user?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={onDelete} loading={remove.isPending}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Delete <span className="font-semibold">{confirmDelete?.name}</span>? Their account will be deactivated (soft delete).
        </p>
      </Modal>
    </div>
  )
}
