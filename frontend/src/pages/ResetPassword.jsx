import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api, { apiError } from '../lib/api'
import { Input } from '../components/ui/Field'
import Button from '../components/ui/Button'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: params.get('email') || '',
    token: params.get('token') || '',
    password: '',
    password_confirmation: '',
  })
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/reset-password', form)
      toast.success('Password reset. Please sign in.')
      navigate('/login', { replace: true })
    } catch (err) {
      toast.error(apiError(err, 'Could not reset password'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 p-4 dark:from-slate-950 dark:to-slate-900">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Choose a new password</h1>
        <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
        <Input
          label="Reset token"
          required
          value={form.token}
          onChange={set('token')}
          placeholder="From the reset email"
        />
        <Input label="New password" type="password" required value={form.password} onChange={set('password')} />
        <Input
          label="Confirm password"
          type="password"
          required
          value={form.password_confirmation}
          onChange={set('password_confirmation')}
        />
        <Button type="submit" loading={loading} className="w-full">
          Reset password
        </Button>
        <Link to="/login" className="block text-center text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          Back to sign in
        </Link>
      </form>
    </div>
  )
}
