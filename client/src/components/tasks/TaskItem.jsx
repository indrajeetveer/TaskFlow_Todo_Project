import { Check, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import Button from '../common/Button.jsx'

const PRIORITY_STYLES = {
  high: 'bg-priority-high-bg text-priority-high-text',
  medium: 'bg-priority-medium-bg text-priority-medium-text',
  low: 'bg-priority-low-bg text-priority-low-text',
}

const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' }

/**
 * Format a due date (and time, when one was set) for display.
 * A time of 23:59 is the "date only" sentinel, so it is hidden.
 */
function formatDue(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  const datePart = date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const isDateOnly = date.getHours() === 23 && date.getMinutes() === 59

  if (isDateOnly) {
    return datePart
  }

  const timePart = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

  return `${datePart}, ${timePart}`
}

function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.medium
  const label = PRIORITY_LABELS[priority] ?? PRIORITY_LABELS.medium

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-caption font-medium ${style}`}
    >
      {label}
    </span>
  )
}

function StatusBadge({ isCompleted, isOverdue }) {
  if (isCompleted) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-0.5 text-caption font-medium text-accent">
        Completed
      </span>
    )
  }

  if (isOverdue) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-priority-high-bg px-2.5 py-0.5 text-caption font-medium text-priority-high-text">
        Overdue
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-0.5 text-caption font-medium text-muted">
      Pending
    </span>
  )
}

/**
 * A single task row with its completion, edit and delete actions.
 * `now` is the reference instant used to decide whether a pending task is
 * overdue (never a completed one).
 */
export default function TaskItem({
  task,
  now,
  onToggle,
  onEdit,
  onDelete,
  isToggling = false,
}) {
  const isCompleted = task.completed
  const due = task.dueDate ? formatDue(task.dueDate) : null
  // A completed task is never overdue.
  const isOverdue =
    !isCompleted &&
    now !== null &&
    Boolean(task.dueDate) &&
    new Date(task.dueDate).getTime() < now

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0 flex-1">
        <p
          className={`text-body font-medium ${isCompleted ? 'text-muted line-through' : 'text-ink'}`}
        >
          {task.title}
        </p>

        {task.description && (
          <p className="mt-1 line-clamp-2 text-supporting text-muted">
            {task.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-2 text-caption text-muted">
          <PriorityBadge priority={task.priority} />
          <StatusBadge isCompleted={isCompleted} isOverdue={isOverdue} />
          <span className={isOverdue ? 'font-medium text-priority-high-text' : ''}>
            {due ? `Due ${due}` : 'No due date'}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
        <Button
          size="sm"
          variant={isCompleted ? 'outline' : 'secondary'}
          icon={isCompleted ? RotateCcw : Check}
          isLoading={isToggling}
          disabled={isToggling}
          onClick={() => onToggle(task)}
        >
          {isCompleted ? 'Reopen' : 'Complete'}
        </Button>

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
    </li>
  )
}
