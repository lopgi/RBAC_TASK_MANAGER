import { ChevronLeft, ChevronRight } from 'lucide-react'

/** Driven by Laravel's paginator `meta` object. */
export default function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
      <span>
        Page {meta.current_page} of {meta.last_page} · {meta.total} total
      </span>
      <div className="flex gap-1">
        <button
          disabled={meta.current_page <= 1}
          onClick={() => onPage(meta.current_page - 1)}
          className="inline-flex items-center rounded-md border border-slate-300 px-2 py-1 disabled:opacity-40 dark:border-slate-600"
        >
          <ChevronLeft size={16} /> Prev
        </button>
        <button
          disabled={meta.current_page >= meta.last_page}
          onClick={() => onPage(meta.current_page + 1)}
          className="inline-flex items-center rounded-md border border-slate-300 px-2 py-1 disabled:opacity-40 dark:border-slate-600"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
