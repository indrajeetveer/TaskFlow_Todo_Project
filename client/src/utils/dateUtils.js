/*
 * Local-date helpers shared by the Weekly Board and the Calendar.
 *
 * Timezone rule: every calendar calculation uses the browser's LOCAL date
 * getters (getFullYear/getMonth/getDate). We never derive a calendar day from
 * `toISOString()` (which is UTC) because that shifts the day for users east or
 * west of UTC. The backend stores `dueDate` as a UTC instant; converting it
 * with `new Date(value)` and reading the local getters round-trips the exact
 * calendar day the user picked.
 */

const pad = (value) => String(value).padStart(2, '0')

/** Weekday headings, Monday first. */
export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * Stable local calendar key ("YYYY-MM-DD"). Used to bucket tasks by day in a
 * way the weekly and monthly views both agree on.
 */
export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Parse a "YYYY-MM-DD" key back into a LOCAL Date at midnight.
 * Avoids `new Date(key)`, which would parse as UTC and can shift the day.
 */
export function dateKeyToDate(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function startOfDay(date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

export function addDays(date, amount) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

export function addWeeks(date, amount) {
  return addDays(date, amount * 7)
}

/** First day of a month, shifted by `amount` months (day pinned to 1). */
export function addMonths(date, amount) {
  const next = new Date(date)
  next.setDate(1)
  next.setMonth(next.getMonth() + amount)
  return next
}

/** Monday-based start of the week containing `date`. */
export function startOfWeek(date) {
  const base = startOfDay(date)
  const offset = (base.getDay() + 6) % 7 // Mon = 0 ... Sun = 6
  return addDays(base, -offset)
}

export function startOfMonth(date) {
  const next = startOfDay(date)
  next.setDate(1)
  return next
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function isSameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

/**
 * 23:59 is the application's "date only" sentinel (see TaskFormModal), so the
 * time portion is treated as "no time set".
 */
export function isEndOfDaySentinel(date) {
  return date.getHours() === 23 && date.getMinutes() === 59
}

/** Local time-of-day label, or '' when no explicit time was set. */
export function formatTimeOfDay(value) {
  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime()) || isEndOfDaySentinel(date)) {
    return ''
  }

  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** "15 – 21 Dec 2026" style range for the weekly board heading. */
export function formatWeekRange(weekStart) {
  const end = addDays(weekStart, 6)
  const sameYear = weekStart.getFullYear() === end.getFullYear()

  const startLabel = weekStart.toLocaleDateString(
    undefined,
    sameYear
      ? { month: 'short', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' },
  )
  const endLabel = end.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return `${startLabel} – ${endLabel}`
}

export function formatMonthLabel(date) {
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

export function formatDayLabel(date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Bucket tasks by their LOCAL due date. Tasks without a due date (or with an
 * unparseable one) are skipped here and surfaced separately.
 */
export function groupTasksByDateKey(tasks) {
  const map = new Map()

  for (const task of tasks) {
    if (!task.dueDate) {
      continue
    }

    const date = new Date(task.dueDate)

    if (Number.isNaN(date.getTime())) {
      continue
    }

    const key = toDateKey(date)
    const bucket = map.get(key)

    if (bucket) {
      bucket.push(task)
    } else {
      map.set(key, [task])
    }
  }

  // Within a day, order by due time (then leave the rest stable).
  for (const bucket of map.values()) {
    bucket.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  }

  return map
}

/** Tasks with no due date at all. */
export function tasksWithoutDueDate(tasks) {
  return tasks.filter((task) => !task.dueDate)
}
