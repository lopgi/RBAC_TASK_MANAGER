import { format, formatDistanceToNow, isPast, parseISO } from 'date-fns'

export function fmtDate(value) {
  if (!value) return '—'
  try {
    return format(typeof value === 'string' ? parseISO(value) : value, 'dd MMM yyyy')
  } catch {
    return '—'
  }
}

export function fmtDateTime(value) {
  if (!value) return '—'
  try {
    return format(typeof value === 'string' ? parseISO(value) : value, 'dd MMM yyyy, HH:mm')
  } catch {
    return '—'
  }
}

export function fmtRelative(value) {
  if (!value) return ''
  try {
    return formatDistanceToNow(parseISO(value), { addSuffix: true })
  } catch {
    return ''
  }
}

export function isOverdue(deadline) {
  if (!deadline) return false
  try {
    return isPast(parseISO(deadline))
  } catch {
    return false
  }
}

/** "in_progress" -> "In Progress" */
export function humanize(value) {
  if (!value) return ''
  return String(value)
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('')
}
