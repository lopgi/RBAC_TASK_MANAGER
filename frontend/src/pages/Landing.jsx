import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  LayoutDashboard,
  KanbanSquare,
  Bell,
  FileClock,
  BarChart3,
  Github,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { icon: ShieldCheck, title: 'Role-based access', desc: 'Admin, Project Manager and Employee — each sees exactly what they should, enforced on every request.' },
  { icon: KanbanSquare, title: 'Kanban & tasks', desc: 'Drag-and-drop boards, assignment history, priorities, deadlines and a full status workflow.' },
  { icon: FileClock, title: 'Work logs & threads', desc: 'Employees log hours with attachments; managers reply in a stored conversation thread.' },
  { icon: Bell, title: 'Deadline automation', desc: '48h / 24h / 12h / 1h reminders and overdue alerts, sent automatically by a background scheduler.' },
  { icon: BarChart3, title: 'Reports & analytics', desc: 'Project completion, employee productivity, hours logged and live progress overviews.' },
  { icon: LayoutDashboard, title: 'Role dashboards', desc: 'Tailored dashboards with charts for every role — no noise, just what matters to you.' },
]

const ROLE_CARDS = [
  { name: 'Admin', color: 'from-indigo-500 to-violet-600', points: ['Full system access', 'Manage users & projects', 'Audit log & analytics'] },
  { name: 'Project Manager', color: 'from-sky-500 to-indigo-600', points: ['Own assigned projects', 'Create & assign tasks', 'Review work logs'] },
  { name: 'Employee', color: 'from-emerald-500 to-teal-600', points: ['Work assigned tasks', 'Submit work logs', 'Deadline notifications'] },
]

export default function Landing() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen overflow-hidden bg-slate-100 text-slate-800 dark:bg-[#06060b] dark:text-slate-100">
      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[30rem] w-[30rem] rounded-full bg-violet-600/15 blur-[120px]" />
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-white/60 backdrop-blur-xl dark:bg-[#06060b]/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <CheckCircle2 size={20} />
            </span>
            <span className="text-lg font-bold tracking-tight">TaskFlow</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm text-slate-500 dark:text-slate-400 md:flex">
            <a href="#features" className="transition hover:text-slate-900 dark:hover:text-white">Features</a>
            <a href="#roles" className="transition hover:text-slate-900 dark:hover:text-white">Roles</a>
            <a href="#stack" className="transition hover:text-slate-900 dark:hover:text-white">Stack</a>
          </nav>
          <Link
            to={user ? '/dashboard' : '/login'}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          >
            {user ? 'Dashboard' : 'Sign in'} <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="mx-auto max-w-4xl px-6 pb-20 pt-24 text-center">
          <div className="animate-in mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            RBAC · Laravel API · React SPA
          </div>
          <h1 className="animate-in text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
            Manage projects & tasks
            <br />
            <span className="text-gradient">your whole team trusts.</span>
          </h1>
          <p className="animate-in mx-auto mt-6 max-w-2xl text-lg text-slate-500 dark:text-slate-400">
            A role-based project & task management platform — projects, assignments, work logs,
            automated deadline reminders and audit trails. Built for clarity, security and scale.
          </p>
          <div className="animate-in mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50"
            >
              {user ? 'Go to dashboard' : 'Get started'} <ArrowRight size={16} />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
            >
              Explore features
            </a>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Demo: <span className="font-mono">admin@taskmanager.test</span> · password <span className="font-mono">password</span>
          </p>
        </div>

        {/* Mock dashboard preview */}
        <div className="mx-auto max-w-5xl px-6 pb-24">
          <div className="glass animate-in overflow-hidden rounded-2xl p-2">
            <div className="rounded-xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400/70" />
                <span className="h-3 w-3 rounded-full bg-amber-400/70" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/70" />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['Projects', '12', 'from-indigo-500/20'],
                  ['Active Tasks', '48', 'from-sky-500/20'],
                  ['Overdue', '3', 'from-rose-500/20'],
                  ['Completion', '96%', 'from-emerald-500/20'],
                ].map(([l, v, g]) => (
                  <div key={l} className={`rounded-xl bg-gradient-to-br ${g} to-transparent p-4 ring-1 ring-inset ring-white/10`}>
                    <p className="text-xs text-slate-400">{l}</p>
                    <p className="mt-1 text-2xl font-bold">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {['To Do', 'In Progress', 'Completed'].map((c, i) => (
                  <div key={c} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <p className="mb-2 text-xs font-medium text-slate-400">{c}</p>
                    {Array.from({ length: 3 - i }).map((_, j) => (
                      <div key={j} className="mb-2 rounded-lg border border-white/5 bg-white/[0.03] p-2">
                        <div className="h-2 w-2/3 rounded bg-white/10" />
                        <div className="mt-2 h-1.5 w-1/3 rounded bg-indigo-400/40" />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Everything a delivery team needs</h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400">From assignment to audit trail — one coherent system.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass group rounded-2xl p-6 transition hover:-translate-y-1">
              <span className="inline-flex rounded-xl bg-gradient-to-br from-indigo-500/20 to-transparent p-3 text-indigo-500 ring-1 ring-inset ring-indigo-500/20 dark:text-indigo-300">
                <f.icon size={22} />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Built around three roles</h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400">Least-privilege by design, enforced end to end.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {ROLE_CARDS.map((r) => (
            <div key={r.name} className="glass rounded-2xl p-6">
              <div className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${r.color} px-3 py-1 text-sm font-semibold text-white`}>
                {r.name}
              </div>
              <ul className="space-y-2.5">
                {r.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <CheckCircle2 size={16} className="text-emerald-500" /> {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Stack */}
      <section id="stack" className="mx-auto max-w-6xl px-6 py-20">
        <div className="glass rounded-3xl px-8 py-12 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Modern, production-ready stack</h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {['Laravel 12', 'Sanctum Auth', 'MySQL', 'React 18', 'Vite', 'Tailwind CSS', 'React Query', 'REST API'].map((t) => (
              <span key={t} className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-8">
            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50"
            >
              {user ? 'Open dashboard' : 'Sign in to continue'} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-slate-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
              <CheckCircle2 size={14} />
            </span>
            <span className="font-semibold text-slate-600 dark:text-slate-300">TaskFlow</span>
            <span>· RBAC Task Manager</span>
          </div>
          <a href="#" className="inline-flex items-center gap-1.5 transition hover:text-slate-800 dark:hover:text-slate-200">
            <Github size={16} /> Source
          </a>
        </div>
      </footer>
    </div>
  )
}
