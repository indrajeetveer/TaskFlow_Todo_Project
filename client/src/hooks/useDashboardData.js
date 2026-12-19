import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '../services/api.js'
import { getApiErrorMessage } from '../utils/getApiErrorMessage.js'

/*
 * These constants mirror the backend definitions in
 * server/src/controllers/task.controller.js so the dashboard numbers match
 * exactly. Both "overdue" and "upcoming" are simple comparisons of a task's
 * dueDate against a reference instant, so they are timezone independent.
 */
const UPCOMING_WINDOW_DAYS = 7
const MS_PER_DAY = 24 * 60 * 60 * 1000
const RECENT_TASK_LIMIT = 5

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  completed: 0,
  overdue: 0,
  upcoming: 0,
  upcomingTasks: [],
}

/**
 * Safely turn a task's dueDate into a timestamp, or null when absent/invalid.
 */
function toDueTimestamp(task) {
  if (!task.dueDate) {
    return null
  }

  const time = new Date(task.dueDate).getTime()

  return Number.isNaN(time) ? null : time
}

/**
 * Loads the authenticated user's tasks once and derives every number the
 * dashboard shows. All values come from real backend data - nothing is mocked.
 *
 * The request uses the shared Axios instance, so the JWT interceptor applies
 * automatically and ownership is enforced by the backend.
 */
export function useDashboardData() {
  const [tasks, setTasks] = useState([])
  // The instant the data was fetched. Captured here (never during render) so
  // every derived value stays a pure function of state.
  const [referenceTime, setReferenceTime] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Prevents the duplicate request React StrictMode fires in development.
  const initialisedRef = useRef(false)

  const load = useCallback(async () => {
    try {
      // "newest" is the backend's default and keeps recent tasks ordered.
      const { data } = await api.get('/tasks', { params: { sort: 'newest' } })
      const list = data?.data?.tasks

      setTasks(Array.isArray(list) ? list : [])
      setReferenceTime(Date.now())
      setError('')
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to load your dashboard right now.'),
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (initialisedRef.current) {
      return
    }

    initialisedRef.current = true
    load()
  }, [load])

  // Used by the error-state retry button (and any future refresh action).
  const refresh = useCallback(() => {
    setIsLoading(true)
    setError('')
    load()
  }, [load])

  const stats = useMemo(() => {
    if (referenceTime === null) {
      return EMPTY_STATS
    }

    const windowEnd = referenceTime + UPCOMING_WINDOW_DAYS * MS_PER_DAY

    let pending = 0
    let completed = 0
    let overdue = 0
    const upcomingTasks = []

    for (const task of tasks) {
      // Completed tasks are never counted as overdue or upcoming.
      if (task.completed) {
        completed += 1
        continue
      }

      pending += 1

      const due = toDueTimestamp(task)

      if (due === null) {
        continue
      }

      if (due < referenceTime) {
        overdue += 1
      } else if (due > referenceTime && due <= windowEnd) {
        upcomingTasks.push(task)
      }
    }

    // Soonest first, matching the backend's "dueDate" ordering.
    upcomingTasks.sort((a, b) => toDueTimestamp(a) - toDueTimestamp(b))

    return {
      total: tasks.length,
      pending,
      completed,
      overdue,
      upcoming: upcomingTasks.length,
      upcomingTasks,
    }
  }, [tasks, referenceTime])

  return {
    recentTasks: tasks.slice(0, RECENT_TASK_LIMIT),
    stats,
    now: referenceTime,
    isLoading,
    error,
    refresh,
  }
}
