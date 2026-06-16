import { PRIORITY_COLORS, STATUS_COLORS } from '../../lib/constants'
import { humanize } from '../../lib/format'

export default function Badge({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  return <Badge className={STATUS_COLORS[status] || STATUS_COLORS.todo}>{humanize(status)}</Badge>
}

export function PriorityBadge({ priority }) {
  return <Badge className={PRIORITY_COLORS[priority] || PRIORITY_COLORS.medium}>{humanize(priority)}</Badge>
}
