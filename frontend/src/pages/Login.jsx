import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  User,
  Eye,
  EyeOff,
  Sparkles,
  Mail,
  Lock,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { apiError } from '../lib/api'
import Button from '../components/ui/Button'

const DEMO = [
  { label: 'Admin', email: 'admin@taskmanager.test', icon: ShieldCheck, color: 'from-indigo-500 to-violet-600' },
  { label: 'Manager', email: 'pm@taskmanager.test', icon: Briefcase, color: 'from-sky-500 to-indigo-600' },
  { label: 'Employee', email: 'employee@taskmanager.test', icon: User, color: 'from-emerald-500 to-teal-600' },
]

const HIGHLIGHTS = [
  'Role-based access control',
  'Kanban boards & task workflow',
  'Automated deadline reminders',
  'Reports & live analytics',
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Welcome back!')
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (err) {
      toast.error(apiError(err, 'Invalid credentials'))
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (d) => {
    setEmail(d.email)
    setPassword('password')
  }

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-slate-100 text-slate-800 dark:bg-[#06060b] dark:text-slate-100">
      {/* Global ambient glows */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-32 -top-32 h-[36rem] w-[36rem] animate-pulse rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute -bottom-32 right-1/4 h-[32rem] w-[32rem] rounded-full bg-violet-600/20 blur-[130px]" />
      </div>

      {/* Left brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between p-12 lg:flex">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        <Link to="/" className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
            <CheckCircle2 size={22} />
          </span>
          <span className="text-xl font-bold tracking-tight">TaskFlow</span>
        </Link>

        <div className="relative animate-in">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur">
            <Sparkles size={13} className="text-indigo-300" /> RBAC · Laravel API · React SPA
          </div>
          <h2 className="max-w-md text-4xl font-extrabold leading-[1.15] tracking-tight">
            Where teams turn plans into <span className="text-gradient">shipped work.</span>
          </h2>
          <ul className="mt-8 space-y-3.5">
            {HIGHLIGHTS.map((h, i) => (
              <li
                key={h}
                className="flex items-center gap-3 text-slate-300"
                style={{ animation: `float-in 0.5s ease-out ${0.1 + i * 0.08}s both` }}
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/25 to-transparent text-indigo-300 ring-1 ring-inset ring-white/10">
                  <CheckCircle2 size={15} />
                </span>
                {h}
              </li>
            ))}
          </ul>

          {/* Glassy stat strip */}
          <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
            {[
              ['3', 'Roles'],
              ['4', 'Reminders'],
              ['100%', 'Audited'],
            ].map(([v, l]) => (
              <div key={l} className="glass rounded-xl px-3 py-3 text-center">
                <p className="text-xl font-bold text-white">{v}</p>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">{l}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-slate-500">© {new Date().getFullYear()} TaskFlow · RBAC Task Manager</p>
      </div>

      {/* Right form */}
      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-md animate-in">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                <CheckCircle2 size={20} />
              </span>
              <span className="text-lg font-bold">TaskFlow</span>
            </Link>
          </div>

          <div className="glass rounded-2xl p-8 shadow-xl">
            <h1 className="text-2xl font-bold tracking-tight">Sign in</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Welcome back. Enter your details to continue.</p>

            <form onSubmit={onSubmit} className="mt-7 space-y-4">
              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                    className="block w-full rounded-xl border-0 bg-white py-2.5 pl-10 pr-3 text-sm ring-1 ring-inset ring-slate-300 transition placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 dark:bg-white/[0.03] dark:text-slate-100 dark:ring-white/10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={show ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="block w-full rounded-xl border-0 bg-white py-2.5 pl-10 pr-10 text-sm ring-1 ring-inset ring-slate-300 transition placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 dark:bg-white/[0.03] dark:text-slate-100 dark:ring-white/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                    tabIndex={-1}
                  >
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-sm font-medium text-indigo-500 hover:text-indigo-400">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" loading={loading} size="lg" icon={loading ? undefined : ArrowRight} className="w-full">
                Sign in
              </Button>
            </form>

            <div className="mt-7 border-t border-slate-200 pt-5 dark:border-white/10">
              <p className="mb-3 text-center text-[11px] uppercase tracking-wider text-slate-400">
                Quick demo login · password: <span className="font-mono lowercase">password</span>
              </p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO.map((d) => (
                  <button
                    key={d.email}
                    type="button"
                    onClick={() => fillDemo(d)}
                    className="group flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 px-2 py-3 transition hover:-translate-y-0.5 hover:border-indigo-400 dark:border-white/10 dark:hover:border-indigo-500/50 dark:hover:bg-white/5"
                  >
                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${d.color} text-white shadow-sm`}>
                      <d.icon size={16} />
                    </span>
                    <span className="text-xs font-medium text-slate-600 group-hover:text-indigo-500 dark:text-slate-300">{d.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-400">
            <Link to="/" className="font-medium text-slate-500 transition hover:text-slate-700 dark:hover:text-slate-300">
              ← Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
