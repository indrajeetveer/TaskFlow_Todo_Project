import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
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
  addMonths,
  dateKeyToDate,
  formatDayLabel,
  formatMonthLabel,
  groupTasksByDateKey,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  toDateKey,
} from '../../utils/dateUtils.js'

const DAYS_IN_WEEK = 7
const MAX_VISIBLE_CHIPS = 3
const MAX_VISIBLE_DOTS = 4

const PRIORITY_DOT = {
  high: 'bg-priority-high-text',
  medium: 'bg-priority-medium-text',
  low: 'bg-priority-low-text',
}

/**
 * Monday-first month grid. Cells from the previous/next month are included so
 * every row has exactly seven days.
 */
function buildMonthGrid(viewMonth) {
  const gridStart = startOfWeek(startOfMonth(viewMonth))
  const lastOfMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0)
  const gridEnd = addDays(startOfWeek(lastOfMonth), DAYS_IN_WEEK - 1)

  const weeks = []
  let cursor = gridStart

  while (cursor.getTime() <= gridEnd.getTime()) {
    const week = []
    for (let index = 0; index < DAYS_IN_WEEK; index += 1) {
      week.push(cursor)
      cursor = addDays(cursor, 1)
    }
    weeks.push(week)
  }

  return weeks
}

function CalendarSkeleton() {
  return (
    <div role="status" aria-label="Loading calendar">
      <span className="sr-only">Loading calendar</span>
      <div className="grid grid-cols-7 gap-px">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="px-2 py-1 text-center text-caption font-medium text-muted"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="mt-1 grid animate-pulse grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
        {Array.from({ length: DAYS_IN_WEEK * 5 }, (_, index) => (
          <div key={index} className="min-h-[88px] bg-surface sm:min-h-[104px]" />
        ))}
      </div>
    </div>
  )
}

function TaskChip({ task, onClick }) {
  const isCompleted = task.completed
  const dot = PRIORITY_DOT[task.priority] ?? PRIORITY_DOT.medium

  return (
    <button
      type="button"
      onClick={onClick}
      title={task.title}
      className={[
        'flex w-full items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-left text-caption transition-colors',
        'hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        isCompleted ? 'text-muted line-through' : 'text-ink',
      ].join(' ')}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${isCompleted ? 'bg-accent' : dot}`}
        aria-hidden="true"
      />
      <span className="truncate">{task.title}</span>
    </button>
  )
}

export default function CalendarPage() {
  const { tasks, isLoading, error, now, refresh, createTask, updateTask, deleteTask, toggleTask } =
    useTasks()
  const actions = useTaskActions({ createTask, updateTask, deleteTask, toggleTask })

  // Month offset relative to the reference instant (0 = current month).
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedKey, setSelectedKey] = useState(null)

  const reference = now !== null ? new Date(now) : null
  const todayKey = reference ? toDateKey(reference) : null
  const viewMonth = reference ? addMonths(startOfMonth(reference), monthOffset) : null

  // Default selection is today; clicking a date overrides it.
  const activeKey = selectedKey ?? todayKey

  const grouped = useMemo(() => groupTasksByDateKey(tasks), [tasks])
  const undatedCount = useMemo(
    () => tasks.filter((task) => !task.dueDate).length,
    [tasks],
  )

  const weeks = viewMonth ? buildMonthGrid(viewMonth) : []
  const gridDays = weeks.flat()

  // Count tasks falling inside the visible month. Derived inline (not memoized)
  // because `grouped` is a Map, which the React Compiler cannot track as a
  // stable memo dependency.
  let monthTaskCount = 0
  if (viewMonth) {
    for (const [key, list] of grouped) {
      if (isSameMonth(dateKeyToDate(key), viewMonth)) {
        monthTaskCount += list.length
      }
    }
  }

  const selectedDate = activeKey ? dateKeyToDate(activeKey) : null
  const selectedTasks = activeKey ? (grouped.get(activeKey) ?? []) : []

  const monthLabel = viewMonth ? formatMonthLabel(viewMonth) : ''
  const showSkeleton = isLoading || reference === null
  const addForSelected = () =>
    actions.openCreate(selectedDate ? selectedDate.toISOString() : null)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendar"
        description="Your tasks plotted across the month. Select a date to see what is due."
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
            aria-label="Previous month"
            onClick={() => setMonthOffset((offset) => offset - 1)}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setMonthOffset(0)
              setSelectedKey(null)
            }}
            disabled={monthOffset === 0 && selectedKey === null}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={ChevronRight}
            aria-label="Next month"
            onClick={() => setMonthOffset((offset) => offset + 1)}
          />
        </div>

        <p className="text-body font-medium text-ink" aria-live="polite">
          {monthLabel}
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
              Could not load your calendar
            </h2>
            <p className="mt-1 max-w-sm text-supporting text-muted">{error}</p>
          </div>
          <Button variant="outline" icon={RefreshCw} onClick={refresh}>
            Retry
          </Button>
        </Card>
      ) : showSkeleton ? (
        <CalendarSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-7 gap-px">
            {WEEKDAY_LABELS.map((label) => (
              <div
                key={label}
                className="px-2 py-1 text-center text-caption font-medium text-muted"
              >
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
            {gridDays.map((day) => {
              const key = toDateKey(day)
              const cellTasks = grouped.get(key) ?? []
              const isCurrentMonth = isSameMonth(day, viewMonth)
              const isToday = key === todayKey
              const isSelected = key === activeKey

              return (
                <div
                  key={key}
                  onClick={() => setSelectedKey(key)}
                  className={[
                    'flex min-h-[88px] cursor-pointer flex-col gap-1 p-1.5 transition-colors sm:min-h-[104px]',
                    isCurrentMonth ? 'bg-surface' : 'bg-background',
                    isSelected ? 'ring-2 ring-inset ring-primary' : '',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      setSelectedKey(key)
                    }}
                    aria-pressed={isSelected}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={day.toLocaleDateString(undefined, {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                    className={[
                      'inline-flex h-6 min-w-6 items-center justify-center self-start rounded-full px-1 text-caption font-medium transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                      isSelected
                        ? 'bg-primary text-white'
                        : isToday
                          ? 'bg-primary/10 text-primary'
                          : isCurrentMonth
                            ? 'text-ink hover:bg-background'
                            : 'text-muted/70 hover:bg-surface',
                    ].join(' ')}
                  >
                    {day.getDate()}
                  </button>

                  {cellTasks.length > 0 && (
                    <>
                      {/* Compact indicator on small screens. */}
                      <span
                        className="flex flex-wrap gap-0.5 sm:hidden"
                        aria-hidden="true"
                      >
                        {cellTasks.slice(0, MAX_VISIBLE_DOTS).map((task) => (
                          <span
                            key={task.id}
                            className={`h-1.5 w-1.5 rounded-full ${
                              task.completed
                                ? 'bg-accent'
                                : (PRIORITY_DOT[task.priority] ?? PRIORITY_DOT.medium)
                            }`}
                          />
                        ))}
                      </span>

                      {/* Readable chips from `sm` up. */}
                      <div className="hidden flex-col gap-1 sm:flex">
                        {cellTasks.slice(0, MAX_VISIBLE_CHIPS).map((task) => (
                          <TaskChip
                            key={task.id}
                            task={task}
                            onClick={(event) => {
                              event.stopPropagation()
                              setSelectedKey(key)
                              actions.openEdit(task)
                            }}
                          />
                        ))}
                        {cellTasks.length > MAX_VISIBLE_CHIPS && (
                          <span className="px-1 text-caption text-muted">
                            +{cellTasks.length - MAX_VISIBLE_CHIPS} more
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>

          {monthTaskCount === 0 && (
            <div className="rounded-lg border border-dashed border-border bg-surface px-4 py-3 text-center text-supporting text-muted">
              No tasks scheduled this month.
            </div>
          )}

          {undatedCount > 0 && (
            <p className="text-supporting text-muted">
              {undatedCount} {undatedCount === 1 ? 'task has' : 'tasks have'} no due
              date.{' '}
              <Link
                to="/tasks"
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                View in My Tasks
              </Link>
              .
            </p>
          )}

          {selectedDate && (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-section-title font-semibold text-ink">
                  {formatDayLabel(selectedDate)}
                </h2>
                <Button size="sm" icon={Plus} onClick={addForSelected}>
                  Add task
                </Button>
              </div>

              {selectedTasks.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No tasks on this date"
                  description="Nothing is scheduled for the selected day."
                  action={
                    <Button icon={Plus} onClick={addForSelected}>
                      Add task for this day
                    </Button>
                  }
                />
              ) : (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedTasks.map((task) => (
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
