import { useCallback, useState } from 'react'
import { ClipboardList, Plus, RefreshCw, Search, TriangleAlert, X } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader.jsx'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import FormAlert from '../../components/auth/FormAlert.jsx'
import TaskItem from '../../components/tasks/TaskItem.jsx'
import TaskFormModal from '../../components/tasks/TaskFormModal.jsx'
import { useTasks } from '../../hooks/useTasks.js'
import { getApiErrorMessage } from '../../utils/getApiErrorMessage.js'

/*
 * Filter options map onto the backend query parameters in
 * server/src/controllers/task.controller.js:
 *   status -> pending | completed
 *   due    -> overdue | upcoming
 *   priority -> high | medium | low
 */
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'high', label: 'High priority' },
  { value: 'medium', label: 'Medium priority' },
  { value: 'low', label: 'Low priority' },
]

function TaskListSkeleton() {
  return (
    <div role="status" aria-label="Loading tasks">
      <span className="sr-only">Loading tasks</span>
      <ul className="space-y-3">
        {[0, 1, 2].map((key) => (
          <li
            key={key}
            className="animate-pulse rounded-xl border border-border bg-surface p-4 shadow-sm"
          >
            <div className="h-4 w-2/3 rounded bg-border" />
            <div className="mt-3 h-3 w-1/2 rounded bg-border" />
            <div className="mt-4 flex gap-2">
              <div className="h-5 w-16 rounded-full bg-border" />
              <div className="h-5 w-16 rounded-full bg-border" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function TasksPage() {
  const {
    tasks,
    isLoading,
    error,
    now,
    search,
    setSearch,
    filter,
    setFilter,
    refresh,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
  } = useTasks()

  // Create/edit dialog. `editingTask === null` means create mode.
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  // Delete confirmation.
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Complete/reopen in-flight task id (prevents duplicate requests).
  const [togglingId, setTogglingId] = useState(null)

  // Errors from delete/toggle actions (form errors live inside the modal).
  const [actionError, setActionError] = useState('')

  const trimmedSearch = search.trim()
  const isFiltering = filter !== 'all' || trimmedSearch.length > 0

  const openCreate = () => {
    setEditingTask(null)
    setIsFormOpen(true)
  }

  const openEdit = (task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingTask(null)
  }

  const handleSubmit = useCallback(
    async (payload) => {
      if (editingTask) {
        await updateTask(editingTask.id, payload)
      } else {
        await createTask(payload)
      }
    },
    [editingTask, createTask, updateTask],
  )

  const handleToggle = async (task) => {
    if (togglingId) {
      return
    }

    setTogglingId(task.id)
    setActionError('')

    try {
      await toggleTask(task)
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Unable to update the task. Please try again.'),
      )
    } finally {
      setTogglingId(null)
    }
  }

  const requestDelete = (task) => {
    setActionError('')
    setTaskToDelete(task)
  }

  const confirmDelete = async () => {
    if (!taskToDelete || isDeleting) {
      return
    }

    setIsDeleting(true)
    setActionError('')

    try {
      await deleteTask(taskToDelete.id)
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Unable to delete the task. Please try again.'),
      )
    } finally {
      setIsDeleting(false)
      setTaskToDelete(null)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setFilter('all')
  }

  const countLabel = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`

  // Only show the full list loader on the first load (no rows yet).
  const showListLoader = isLoading && tasks.length === 0 && !error

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Tasks"
        description="Create, prioritise and track everything you need to get done."
        action={
          <Button icon={Plus} onClick={openCreate}>
            Add task
          </Button>
        }
      />

      <Card className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks by title or description"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-10 text-body text-ink transition-colors placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="text-supporting text-muted" aria-live="polite">
            {isLoading && tasks.length > 0 ? 'Updating...' : countLabel}
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter tasks"
        >
          {FILTERS.map((option) => {
            const isActive = filter === option.value

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                aria-pressed={isActive}
                className={[
                  'rounded-full border px-3 py-1 text-supporting font-medium transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-surface text-muted hover:bg-background hover:text-ink',
                ].join(' ')}
              >
                {option.label}
              </button>
            )
          })}

          {isFiltering && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full px-3 py-1 text-supporting font-medium text-muted underline-offset-2 transition-colors hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              Clear
            </button>
          )}
        </div>
      </Card>

      {actionError && <FormAlert message={actionError} />}

      {showListLoader ? (
        <TaskListSkeleton />
      ) : error ? (
        <Card className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-priority-high-bg text-priority-high-text">
            <TriangleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-section-title font-semibold text-ink">
              Could not load tasks
            </h2>
            <p className="mt-1 max-w-sm text-supporting text-muted">{error}</p>
          </div>
          <Button variant="outline" icon={RefreshCw} onClick={refresh}>
            Retry
          </Button>
        </Card>
      ) : tasks.length === 0 ? (
        isFiltering ? (
          <EmptyState
            icon={Search}
            title="No matching tasks"
            description="No tasks match your search or filters. Try adjusting them to see more results."
            action={
              <Button variant="outline" icon={X} onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No tasks yet"
            description="Get started by adding your first task to stay organised."
            action={
              <Button icon={Plus} onClick={openCreate}>
                Add task
              </Button>
            }
          />
        )
      ) : (
        <ul
          className={`space-y-3 transition-opacity ${isLoading ? 'opacity-60' : 'opacity-100'}`}
        >
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              now={now}
              onToggle={handleToggle}
              onEdit={openEdit}
              onDelete={requestDelete}
              isToggling={togglingId === task.id}
            />
          ))}
        </ul>
      )}

      {isFormOpen && (
        <TaskFormModal
          key={editingTask ? editingTask.id : 'new-task'}
          task={editingTask}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete task"
        description={
          taskToDelete
            ? `Delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onClose={() => {
          if (!isDeleting) {
            setTaskToDelete(null)
          }
        }}
        isConfirming={isDeleting}
      />
    </div>
  )
}
