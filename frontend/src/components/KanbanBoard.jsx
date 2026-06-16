import { useEffect, useMemo, useState } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { Link } from 'react-router-dom'
import { GripVertical } from 'lucide-react'
import { KANBAN_COLUMNS } from '../lib/constants'
import { humanize, fmtDateTime, isOverdue } from '../lib/format'
import { PriorityBadge } from './ui/Badge'
import { Avatar } from './ui/Misc'

const COLUMN_ACCENT = {
  todo: 'border-t-slate-400',
  in_progress: 'border-t-amber-400',
  in_review: 'border-t-violet-400',
  blocked: 'border-t-rose-400',
  completed: 'border-t-emerald-400',
}

function groupByStatus(tasks) {
  const cols = Object.fromEntries(KANBAN_COLUMNS.map((s) => [s, []]))
  for (const t of tasks) {
    if (cols[t.status]) cols[t.status].push(t)
    else cols.todo.push(t)
  }
  return cols
}

export default function KanbanBoard({ tasks, onMove, canDrag = true }) {
  const initial = useMemo(() => groupByStatus(tasks), [tasks])
  const [columns, setColumns] = useState(initial)

  // Re-sync when the upstream task list changes (refetch, filters).
  useEffect(() => setColumns(initial), [initial])

  function onDragEnd(result) {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    const from = source.droppableId
    const to = destination.droppableId
    const taskId = Number(draggableId)

    // Optimistic local move.
    setColumns((prev) => {
      const next = { ...prev, [from]: [...prev[from]], [to]: [...prev[to]] }
      const idx = next[from].findIndex((t) => t.id === taskId)
      if (idx === -1) return prev
      const [moved] = next[from].splice(idx, 1)
      next[to].splice(destination.index, 0, { ...moved, status: to })
      return next
    })

    if (from !== to) onMove(taskId, to)
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {KANBAN_COLUMNS.map((status) => (
          <Droppable droppableId={status} key={status} isDropDisabled={!canDrag}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex w-72 shrink-0 flex-col rounded-xl border border-t-4 ${COLUMN_ACCENT[status]} border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 ${
                  snapshot.isDraggingOver ? 'ring-2 ring-indigo-300' : ''
                }`}
              >
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{humanize(status)}</span>
                  <span className="rounded-full bg-slate-200 px-2 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                    {columns[status]?.length || 0}
                  </span>
                </div>

                <div className="flex-1 space-y-2 px-2 pb-2">
                  {columns[status]?.map((task, index) => (
                    <Draggable key={task.id} draggableId={String(task.id)} index={index} isDragDisabled={!canDrag}>
                      {(dragProvided, dragSnapshot) => (
                        <div
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-800 ${
                            dragSnapshot.isDragging ? 'ring-2 ring-indigo-400' : ''
                          }`}
                        >
                          <div className="flex items-start gap-1">
                            {canDrag && (
                              <span {...dragProvided.dragHandleProps} className="mt-0.5 cursor-grab text-slate-300 hover:text-slate-500">
                                <GripVertical size={14} />
                              </span>
                            )}
                            <Link to={`/tasks/${task.id}`} className="flex-1 text-sm font-medium text-slate-800 hover:text-indigo-600 dark:text-slate-100">
                              {task.title}
                            </Link>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <PriorityBadge priority={task.priority} />
                            {task.assignee && <Avatar name={task.assignee.name} size={22} />}
                          </div>
                          {task.deadline && (
                            <p className={`mt-2 text-[11px] ${isOverdue(task.deadline) && task.status !== 'completed' ? 'text-rose-500' : 'text-slate-400'}`}>
                              {fmtDateTime(task.deadline)}
                            </p>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  )
}
