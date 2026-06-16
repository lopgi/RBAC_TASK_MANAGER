import { initials } from '../../lib/format'
import Spinner from './Spinner'

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Avatar({ name, size = 36 }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials(name) || '?'}
    </span>
  )
}

export function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-slate-700">
      {Icon && <Icon className="mb-3 text-slate-400" size={32} />}
      <p className="font-medium text-slate-600 dark:text-slate-300">{title}</p>
      {hint && <p className="mt-1 text-sm text-slate-400">{hint}</p>}
    </div>
  )
}

export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-slate-500 dark:text-slate-400">
      <Spinner size={20} /> <span className="text-sm">{label}</span>
    </div>
  )
}

export function ErrorBlock({ message = 'Failed to load.' }) {
  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
      {message}
    </div>
  )
}

export function Stat({ label, value, icon: Icon, accent = 'indigo', hint }) {
  const accents = {
    indigo: 'from-indigo-500/20 to-indigo-500/5 text-indigo-500 dark:text-indigo-300 ring-indigo-500/20',
    emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-500 dark:text-emerald-300 ring-emerald-500/20',
    amber: 'from-amber-500/20 to-amber-500/5 text-amber-500 dark:text-amber-300 ring-amber-500/20',
    rose: 'from-rose-500/20 to-rose-500/5 text-rose-500 dark:text-rose-300 ring-rose-500/20',
    sky: 'from-sky-500/20 to-sky-500/5 text-sky-500 dark:text-sky-300 ring-sky-500/20',
  }
  return (
    <div className="glass group relative overflow-hidden rounded-2xl p-5 transition-all hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <span className={`rounded-xl bg-gradient-to-br p-2.5 ring-1 ring-inset ${accents[accent]}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
    </div>
  )
}
