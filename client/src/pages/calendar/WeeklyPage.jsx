import { useMemo, useState } from 'react'
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react'
import PageHeader from '../../components/common/PageHeader.jsx'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import FormAlert from '../../components/auth/FormAlert.jsx'
import TaskCard from '../../components/tasks/TaskCard.jsx'
import TaskFormModal from '../../components/tasks/TaskFormModal.jsx'
import { useTasks } from '../../hooks/useTasks.js'
import { useTaskActions } from '../../hooks/useTaskActions.js'
import {
  WEEKDAY_LABELS,
  addDays,
  addWeeks,
  formatWeekRange,
  groupTasksByDateKey,
  startOfWeek,
  tasksWithoutDueDate,
  toDateKey,
} from '../../utils/dateUtils.js'

const DAYS_IN_WEEK = 7

function BoardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading weekly board"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 board:grid-cols-7"
    >
      <span className="sr-only">Loading weekly board</span>
      {Array.from({ length: DAYS_IN_WEEK }, (_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl border border-border bg-surface p-3"
        >
          <div className="h-4 w-20 rounded bg-border" />
          <div className="mt-3 h-16 rounded-lg bg-border" />
          <div className="mt-2 h-16 rounded-lg bg-border" />
        </div>
      ))}
    </div>
  )
}

export default function WeeklyPage() {
  const { tasks, isLoading, error, now, refresh, createTask, updateTask, deleteTask, toggleTask } =
    useTasks()
  const actions = useTaskActions({ createTask, updateTask, deleteTask, toggleTask })

  // Week offset relative to the reference instant (0 = current week).
  const [weekOffset, setWeekOffset] = useState(0)

  const reference = now !== null ? new Date(now) : null
  const todayKey = reference ? toDateKey(reference) : null
  const weekStart = reference ? addWeeks(startOfWeek(reference), weekOffset) : null

  const days = weekStart
    ? Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(weekStart, index))
    : []

  const grouped = useMemo(() => groupTasksByDateKey(tasks), [tasks])
  const undated = useMemo(() => tasksWithoutDueDate(tasks), [tasks])

  const weekTaskCount = days.reduce(
    (total, day) => total + (grouped.get(toDateKey(day))?.length ?? 0),
    0,
  )

  const rangeLabel = weekStart ? formatWeekRange(weekStart) : ''

  const showSkeleton = isLoading || reference === null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly Board"
        description="See your week at a glance. Tasks appear under the day they are due."
        action={
          <Button icon={Plus} onClick={() => actions.openCreate()}>
            Add task
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            icon={ChevronLeft}
            aria-label="Previous week"
            onClick={() => setWeekOffset((offset) => offset - 1)}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekOffset(0)}
            disabled={weekOffset === 0}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={ChevronRight}
            aria-label="Next week"
            onClick={() => setWeekOffset((offset) => offset + 1)}
          />
        </div>

        <p className="text-body font-medium text-ink" aria-live="polite">
          {rangeLabel}
        </p>
      </Card>

      {actions.actionError && <FormAlert message={actions.actionError} />}

      {error ? (
        <Card className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-priority-high-bg text-priority-high-text">
            <TriangleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-section-title font-semibold text-ink">
              Could not load your week
            </h2>
            <p className="mt-1 max-w-sm text-supporting text-muted">{error}</p>
          </div>
          <Button variant="outline" icon={RefreshCw} onClick={refresh}>
            Retry
          </Button>
        </Card>
      ) : showSkeleton ? (
        <BoardSkeleton />
      ) : weekTaskCount === 0 && undated.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          title="Nothing scheduled this week"
          description="There are no tasks due in the selected week. Add a task or move to another week."
          action={
            <Button icon={Plus} onClick={() => actions.openCreate()}>
              Add task
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex gap-3 overflow-x-auto pb-2 board:grid board:grid-cols-7 board:overflow-visible">
            {days.map((day, index) => {
              const key = toDateKey(day)
              const dayTasks = grouped.get(key) ?? []
              const isToday = key === todayKey
              const dayLabel = day.toLocaleDateString(undefined, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })

              return (
                <section
                  key={key}
                  aria-label={dayLabel}
                  className={[
                    'flex min-w-[240px] flex-col gap-3 rounded-xl border p-3 board:min-w-0',
                    isToday
                      ? 'border-primary/50 bg-primary/5'
                      : 'border-border bg-background',
                  ].join(' ')}
                >
                  <header className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-supporting font-semibold text-ink">
                        {WEEKDAY_LABELS[index]}
                      </p>
                      <p className="text-caption text-muted">
                        {day.toLocaleDateString(undefined, {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </div>
                    {isToday && (
                      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-caption font-medium text-primary">
                        Today
                      </span>
                    )}
                  </header>

                  {dayTasks.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border px-2 py-3 text-center text-caption text-muted">
                      No tasks
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {dayTasks.map((task) => (
                        <li key={task.id}>
                          <TaskCard
                            task={task}
                            now={now}
                            onToggle={actions.handleToggle}
                            onEdit={actions.openEdit}
                            onDelete={actions.requestDelete}
                            isToggling={actions.togglingId === task.id}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>

          {undated.length > 0 && (
            <Card className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-section-title font-semibold text-ink">
                  No due date
                </h2>
                <span className="text-caption text-muted">
                  {undated.length} {undated.length === 1 ? 'task' : 'tasks'}
                </span>
              </div>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {undated.map((task) => (
                  <li key={task.id}>
                    <TaskCard
                      task={task}
                      now={now}
                      onToggle={actions.handleToggle}
                      onEdit={actions.openEdit}
                      onDelete={actions.requestDelete}
                      isToggling={actions.togglingId === task.id}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}

      {actions.isFormOpen && (
        <TaskFormModal
          key={actions.editingTask ? actions.editingTask.id : 'new-task'}
          task={actions.editingTask}
          initialDueDate={actions.formSeedDate}
          onClose={actions.closeForm}
          onSubmit={actions.handleSubmit}
        />
      )}

      <ConfirmDialog
        open={Boolean(actions.taskToDelete)}
        title="Delete task"
        description={
          actions.taskToDelete
            ? `Delete "${actions.taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={actions.confirmDelete}
        onClose={actions.dismissDelete}
        isConfirming={actions.isDeleting}
      />
    </div>
  )
}
