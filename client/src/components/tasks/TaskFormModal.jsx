import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import Button from '../common/Button.jsx'
import FormAlert from '../auth/FormAlert.jsx'
import TextField from '../auth/TextField.jsx'
import { getApiErrorMessage } from '../../utils/getApiErrorMessage.js'

const MAX_TITLE_LENGTH = 120
const MAX_DESCRIPTION_LENGTH = 1000

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const pad = (value) => String(value).padStart(2, '0')

// <input type="date"> value ("YYYY-MM-DD") in the user's local timezone.
function toDateInput(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// <input type="time"> value ("HH:MM") in the user's local timezone.
// A time of 23:59 is our "date only" sentinel, so it maps back to empty.
function toTimeInput(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const hours = date.getHours()
  const minutes = date.getMinutes()

  if (hours === 23 && minutes === 59) {
    return ''
  }

  return `${pad(hours)}:${pad(minutes)}`
}

/**
 * Turn the date/time inputs into the ISO string the backend expects.
 * A date without a time defaults to the end of that day so a task due "today"
 * is not immediately treated as overdue.
 */
function combineDateTime(dateStr, timeStr) {
  if (!dateStr) {
    return null
  }

  const [year, month, day] = dateStr.split('-').map(Number)
  const [hours, minutes] = (timeStr || '23:59').split(':').map(Number)
  const date = new Date(year, month - 1, day, hours, minutes, 0, 0)

  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const FIELD_CLASS =
  'w-full rounded-lg border border-border bg-surface text-body text-ink placeholder:text-muted/60 transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-background disabled:text-muted'

const LABEL_CLASS = 'text-supporting font-medium text-ink'

/**
 * Reusable create/edit task dialog.
 *
 * Rendered only while open, so a fresh mount always initialises the fields
 * from the `task` prop (null = create mode). Both modes share this one form.
 * In create mode `initialDueDate` (an ISO string) can pre-fill the due date,
 * e.g. when adding a task from a specific calendar day.
 */
export default function TaskFormModal({
  task = null,
  initialDueDate = null,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(task)
  const seedDue = task?.dueDate ?? initialDueDate ?? null

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState(task?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(seedDue ? toDateInput(seedDue) : '')
  const [dueTime, setDueTime] = useState(seedDue ? toTimeInput(seedDue) : '')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const dialogRef = useRef(null)

  // Lock body scroll, focus the dialog and wire up Escape-to-close.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSaving) {
        onClose?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSaving, onClose])

  function validate() {
    const next = {}
    const trimmedTitle = title.trim()

    if (!trimmedTitle) {
      next.title = 'Title is required'
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      next.title = `Title cannot exceed ${MAX_TITLE_LENGTH} characters`
    }

    if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
      next.description = `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters`
    }

    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSaving) {
      return
    }

    const fieldErrors = validate()

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors)
      return
    }

    setIsSaving(true)
    setFormError('')

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: combineDateTime(dueDate, dueTime),
      })
      onClose()
    } catch (err) {
      setFormError(
        getApiErrorMessage(err, 'Unable to save the task. Please try again.'),
      )
    } finally {
      setIsSaving(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
      <div
        className="fixed inset-0 bg-ink/40"
        onClick={isSaving ? undefined : onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        className="relative my-8 w-full max-w-lg rounded-xl border border-border bg-surface p-6 shadow-lg focus:outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <h2
            id="task-form-title"
            className="text-section-title font-semibold text-ink"
          >
            {isEditing ? 'Edit task' : 'Add task'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <FormAlert message={formError} />

          <TextField
            id="task-title"
            label="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            error={errors.title}
            placeholder="e.g. Prepare the weekly report"
            disabled={isSaving}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-description" className={LABEL_CLASS}>
              Description <span className="text-muted">(optional)</span>
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isSaving}
              rows={3}
              placeholder="Add more detail about this task..."
              aria-invalid={errors.description ? 'true' : undefined}
              aria-describedby={errors.description ? 'task-description-error' : undefined}
              className={`${FIELD_CLASS} min-h-[88px] resize-y px-3 py-2`}
            />
            {errors.description && (
              <p id="task-description-error" className="text-caption text-priority-high-text">
                {errors.description}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-priority" className={LABEL_CLASS}>
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              disabled={isSaving}
              className={`${FIELD_CLASS} h-11 px-3`}
            >
              {PRIORITIES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-due-date" className={LABEL_CLASS}>
                Due date <span className="text-muted">(optional)</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                disabled={isSaving}
                className={`${FIELD_CLASS} h-11 px-3`}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-due-time" className={LABEL_CLASS}>
                Due time <span className="text-muted">(optional)</span>
              </label>
              <input
                id="task-due-time"
                type="time"
                value={dueTime}
                onChange={(event) => setDueTime(event.target.value)}
                disabled={isSaving || !dueDate}
                className={`${FIELD_CLASS} h-11 px-3`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSaving}>
              {isEditing ? 'Save changes' : 'Create task'}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
