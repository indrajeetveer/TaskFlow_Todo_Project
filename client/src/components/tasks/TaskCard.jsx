import { Check, Clock, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import Button from '../common/Button.jsx'
import { formatTimeOfDay } from '../../utils/dateUtils.js'

/*
 * Compact vertical task card used by the Weekly Board columns and the
 * Calendar's selected-date panel. TaskItem is too wide for a Kanban column
 * (its `sm:flex-row` breakpoint is viewport-based), so this presents the same
 * information and the same actions in a narrow-friendly layout.
 */
const PRIORITY_STYLES = {
  high: 'bg-priority-high-bg text-priority-high-text',
  medium: 'bg-priority-medium-bg text-priority-medium-text',
  low: 'bg-priority-low-bg text-priority-low-text',
}

const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' }

function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.medium
  const label = PRIORITY_LABELS[priority] ?? PRIORITY_LABELS.medium

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-caption font-medium ${style}`}
    >
      {label}
    </span>
  )
}

function StatusBadge({ isCompleted, isOverdue }) {
  if (isCompleted) {
    return (
      <span className="inline-flex items-center rounded-full bg-accent/10 px-2 py-0.5 text-caption font-medium text-accent">
        Completed
      </span>
    )
  }

  if (isOverdue) {
    return (
      <span className="inline-flex items-center rounded-full bg-priority-high-bg px-2 py-0.5 text-caption font-medium text-priority-high-text">
        Overdue
      </span>
    )
  }

  return (
    <span className="inline-flex items-center rounded-full bg-background px-2 py-0.5 text-caption font-medium text-muted">
      Pending
    </span>
  )
}

export default function TaskCard({
  task,
  now,
  onToggle,
  onEdit,
  onDelete,
  isToggling = false,
}) {
  const isCompleted = task.completed
  const due = task.dueDate ? new Date(task.dueDate) : null
  const hasValidDue = Boolean(due) && !Number.isNaN(due.getTime())
  const time = hasValidDue ? formatTimeOfDay(due) : ''
  // A completed task is never overdue.
  const isOverdue =
    !isCompleted && now !== null && hasValidDue && due.getTime() < now

  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-3 shadow-sm">
      <p
        className={`break-words text-supporting font-medium ${isCompleted ? 'text-muted line-through' : 'text-ink'}`}
      >
        {task.title}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        <StatusBadge isCompleted={isCompleted} isOverdue={isOverdue} />
        {time && (
          <span
            className={`inline-flex items-center gap-1 text-caption ${
              isOverdue ? 'font-medium text-priority-high-text' : 'text-muted'
            }`}
          >
            <Clock className="h-3 w-3" aria-hidden="true" />
            {time}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="sm"
          variant={isCompleted ? 'outline' : 'secondary'}
          icon={isCompleted ? RotateCcw : Check}
          isLoading={isToggling}
          disabled={isToggling}
          className="flex-1"
          onClick={() => onToggle(task)}
        >
          {isCompleted ? 'Reopen' : 'Complete'}
        </Button>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            icon={Pencil}
            aria-label={`Edit ${task.title}`}
            onClick={() => onEdit(task)}
          />

          <Button
            size="sm"
            variant="outline"
            icon={Trash2}
            aria-label={`Delete ${task.title}`}
            className="text-priority-high-text hover:bg-priority-high-bg"
            onClick={() => onDelete(task)}
          />
        </div>
      </div>
    </div>
  )
}
