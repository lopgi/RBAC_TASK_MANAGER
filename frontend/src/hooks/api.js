import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../lib/api'

const get = (url, params) => api.get(url, { params }).then((r) => r.data)

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
export const useDashboard = () =>
  useQuery({ queryKey: ['dashboard'], queryFn: () => get('/dashboard').then((d) => d.data) })

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------
export const useProjects = (filters) =>
  useQuery({ queryKey: ['projects', filters], queryFn: () => get('/projects', filters) })

export const useProject = (id) =>
  useQuery({ queryKey: ['project', id], queryFn: () => get(`/projects/${id}`).then((d) => d.data), enabled: !!id })

export function useProjectMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['projects'] })
  return {
    create: useMutation({ mutationFn: (body) => api.post('/projects', body), onSuccess: invalidate }),
    update: useMutation({
      mutationFn: ({ id, ...body }) => api.patch(`/projects/${id}`, body),
      onSuccess: (_d, v) => {
        invalidate()
        qc.invalidateQueries({ queryKey: ['project', v.id] })
      },
    }),
    archive: useMutation({ mutationFn: (id) => api.post(`/projects/${id}/archive`), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id) => api.delete(`/projects/${id}`), onSuccess: invalidate }),
  }
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------
export const useTasks = (filters) =>
  useQuery({ queryKey: ['tasks', filters], queryFn: () => get('/tasks', filters) })

export const useTask = (id) =>
  useQuery({ queryKey: ['task', id], queryFn: () => get(`/tasks/${id}`).then((d) => d.data), enabled: !!id })

export const useTaskTimeline = (id) =>
  useQuery({ queryKey: ['task-timeline', id], queryFn: () => get(`/tasks/${id}/timeline`), enabled: !!id })

export function useTaskMutations() {
  const qc = useQueryClient()
  const invalidate = (id) => {
    qc.invalidateQueries({ queryKey: ['tasks'] })
    if (id) qc.invalidateQueries({ queryKey: ['task', id] })
    qc.invalidateQueries({ queryKey: ['dashboard'] })
  }
  return {
    create: useMutation({ mutationFn: (body) => api.post('/tasks', body), onSuccess: () => invalidate() }),
    update: useMutation({
      mutationFn: ({ id, ...body }) => api.patch(`/tasks/${id}`, body),
      onSuccess: (_d, v) => invalidate(v.id),
    }),
    setStatus: useMutation({
      mutationFn: ({ id, status }) => api.patch(`/tasks/${id}/status`, { status }),
      onSuccess: (_d, v) => invalidate(v.id),
    }),
    assign: useMutation({
      mutationFn: ({ id, assignee_id }) => api.post(`/tasks/${id}/assign`, { assignee_id }),
      onSuccess: (_d, v) => invalidate(v.id),
    }),
    remove: useMutation({ mutationFn: (id) => api.delete(`/tasks/${id}`), onSuccess: () => invalidate() }),
  }
}

// ---------------------------------------------------------------------------
// Work logs
// ---------------------------------------------------------------------------
export const useWorkLogs = (filters) =>
  useQuery({ queryKey: ['work-logs', filters], queryFn: () => get('/work-logs', filters) })

export const useTaskWorkLogs = (taskId) =>
  useQuery({ queryKey: ['task-work-logs', taskId], queryFn: () => get(`/tasks/${taskId}/work-logs`), enabled: !!taskId })

export const useWorkLog = (id) =>
  useQuery({ queryKey: ['work-log', id], queryFn: () => get(`/work-logs/${id}`).then((d) => d.data), enabled: !!id })

export function useWorkLogMutations() {
  const qc = useQueryClient()
  return {
    submit: useMutation({
      mutationFn: ({ taskId, formData }) =>
        api.post(`/tasks/${taskId}/work-logs`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
      onSuccess: (_d, v) => {
        qc.invalidateQueries({ queryKey: ['task-work-logs', v.taskId] })
        qc.invalidateQueries({ queryKey: ['work-logs'] })
      },
    }),
    reply: useMutation({
      mutationFn: ({ logId, message }) => api.post(`/work-logs/${logId}/replies`, { message }),
      onSuccess: (_d, v) => {
        qc.invalidateQueries({ queryKey: ['work-log', v.logId] })
        qc.invalidateQueries({ queryKey: ['task-work-logs'] })
        qc.invalidateQueries({ queryKey: ['work-logs'] })
      },
    }),
  }
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export const useNotifications = (filters) =>
  useQuery({ queryKey: ['notifications', filters], queryFn: () => get('/notifications', filters) })

export const useUnreadCount = () =>
  useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () => get('/notifications/unread-count').then((d) => d.unread_count),
    refetchInterval: 30_000,
  })

export function useNotificationMutations() {
  const qc = useQueryClient()
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['notifications'] })
    qc.invalidateQueries({ queryKey: ['notifications-unread'] })
  }
  return {
    markRead: useMutation({ mutationFn: (id) => api.post(`/notifications/${id}/read`), onSuccess: invalidate }),
    markAllRead: useMutation({ mutationFn: () => api.post('/notifications/read-all'), onSuccess: invalidate }),
  }
}

// ---------------------------------------------------------------------------
// Users / roles (admin)
// ---------------------------------------------------------------------------
export const useUsers = (filters) =>
  useQuery({ queryKey: ['users', filters], queryFn: () => get('/users', filters) })

export const useRoles = () =>
  useQuery({ queryKey: ['roles'], queryFn: () => get('/roles').then((d) => d.data), staleTime: Infinity })

export function useUserMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['users'] })
  return {
    create: useMutation({ mutationFn: (body) => api.post('/users', body), onSuccess: invalidate }),
    update: useMutation({ mutationFn: ({ id, ...body }) => api.patch(`/users/${id}`, body), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id) => api.delete(`/users/${id}`), onSuccess: invalidate }),
  }
}

// Convenience: fetch all PMs / employees for select inputs.
export const usePmOptions = () =>
  useQuery({
    queryKey: ['users', 'pm-options'],
    queryFn: () => get('/users', { role: 'project_manager', per_page: 100 }).then((d) => d.data),
  })

// Employees available for assignment. Uses the admin+PM-accessible endpoint
// (the full /users directory is admin-only).
export const useEmployeeOptions = () =>
  useQuery({
    queryKey: ['assignable-employees'],
    queryFn: () => get('/assignable-employees').then((d) => d.data),
  })

// ---------------------------------------------------------------------------
// Audit logs + reports
// ---------------------------------------------------------------------------
export const useAuditLogs = (filters) =>
  useQuery({ queryKey: ['audit-logs', filters], queryFn: () => get('/audit-logs', filters) })

export const useProjectReport = (id) =>
  useQuery({ queryKey: ['report-project', id], queryFn: () => get(`/reports/projects/${id}`).then((d) => d.data), enabled: !!id })

export const useEmployeeReport = (id) =>
  useQuery({ queryKey: ['report-employee', id], queryFn: () => get(`/reports/employees/${id}`).then((d) => d.data), enabled: !!id })
