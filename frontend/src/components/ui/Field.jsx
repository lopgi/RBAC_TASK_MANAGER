// Form field primitives: Input, Textarea, Select, all sharing one label/error shell.

const baseControl =
  'block w-full rounded-lg border-0 px-3 py-2 text-sm text-slate-800 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-600 disabled:opacity-60'

function Shell({ label, error, required, children }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
      )}
      {children}
      {error && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{error}</span>}
    </label>
  )
}

export function Input({ label, error, required, className = '', ...props }) {
  return (
    <Shell label={label} error={error} required={required}>
      <input className={`${baseControl} ${className}`} {...props} />
    </Shell>
  )
}

export function Textarea({ label, error, required, className = '', rows = 4, ...props }) {
  return (
    <Shell label={label} error={error} required={required}>
      <textarea rows={rows} className={`${baseControl} ${className}`} {...props} />
    </Shell>
  )
}

export function Select({ label, error, required, children, className = '', ...props }) {
  return (
    <Shell label={label} error={error} required={required}>
      <select className={`${baseControl} ${className}`} {...props}>
        {children}
      </select>
    </Shell>
  )
}
