import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  ListChecks,
  FileClock,
  Bell,
  Users,
  ScrollText,
  BarChart3,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useUnreadCount } from '../../hooks/api'
import { Avatar } from '../ui/Misc'
import { ROLES } from '../../lib/constants'

const GROUPS = [
  {
    label: 'Overview',
    links: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'project_manager', 'employee'] }],
  },
  {
    label: 'Workspace',
    links: [
      { to: '/projects', label: 'Projects', icon: FolderKanban, roles: ['admin', 'project_manager', 'employee'] },
      { to: '/tasks', label: 'Tasks', icon: ListChecks, roles: ['admin', 'project_manager', 'employee'] },
      { to: '/work-logs', label: 'Work Logs', icon: FileClock, roles: ['admin', 'project_manager', 'employee'] },
      { to: '/notifications', label: 'Notifications', icon: Bell, roles: ['admin', 'project_manager', 'employee'], badge: 'notifications' },
    ],
  },
  {
    label: 'Insights',
    links: [{ to: '/reports', label: 'Reports', icon: BarChart3, roles: ['admin', 'project_manager'] }],
  },
  {
    label: 'Administration',
    links: [
      { to: '/users', label: 'Users', icon: Users, roles: ['admin'] },
      { to: '/audit-logs', label: 'Audit Log', icon: ScrollText, roles: ['admin'] },
    ],
  },
]

export default function Sidebar({ onNavigate }) {
  const { user, role } = useAuth()
  const { data: unread = 0 } = useUnreadCount()

  const groups = GROUPS.map((g) => ({
    ...g,
    links: g.links.filter((l) => l.roles.includes(role)),
  })).filter((g) => g.links.length > 0)

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white/70 backdrop-blur-xl dark:border-white/[0.06] dark:bg-white/[0.015]">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 pb-3 pt-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
          <CheckCircle2 size={20} />
        </span>
        <div>
          <p className="text-[15px] font-bold leading-tight tracking-tight text-slate-900 dark:text-white">TaskFlow</p>
          <p className="text-[11px] uppercase tracking-[0.15em] text-slate-400">RBAC Manager</p>
        </div>
      </div>

      <div className="mx-4 my-1 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent dark:via-white/10" />

      {/* Nav groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400/80">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.links.map(({ to, label, icon: Icon, badge }) => (
                <NavLink key={to} to={to} onClick={onNavigate}>
                  {({ isActive }) => (
                    <span
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-indigo-500/15 to-transparent text-slate-900 shadow-sm dark:text-white'
                          : 'text-slate-500 hover:translate-x-0.5 hover:bg-slate-100/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-100'
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-indigo-400 to-violet-500 shadow-[0_0_8px] shadow-indigo-500/60" />
                      )}
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                          isActive
                            ? 'bg-gradient-to-br from-indigo-500/25 to-violet-500/10 text-indigo-500 ring-1 ring-inset ring-indigo-500/20 dark:text-indigo-300'
                            : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <span className="flex-1">{label}</span>
                      {badge === 'notifications' && unread > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white shadow-sm">
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User chip */}
      <div className="px-3 pb-4 pt-2">
        <div className="glass flex items-center gap-3 rounded-xl p-2.5">
          <Avatar name={user?.name} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{user?.name}</p>
            <p className="flex items-center gap-1 text-[11px] text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {ROLES[role] || role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}
