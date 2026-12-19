import { useCallback, useEffect, useRef, useState } from 'react'
import * as taskService from '../services/taskService.js'
import { getApiErrorMessage } from '../utils/getApiErrorMessage.js'

const SEARCH_DEBOUNCE_MS = 350
const DEFAULT_SORT = 'newest'

/**
 * Translate a UI filter value into the backend query parameters it maps onto.
 * The parameter names match server/src/controllers/task.controller.js.
 */
function filterToParams(filter) {
  switch (filter) {
    case 'pending':
    case 'completed':
      return { status: filter }
    case 'overdue':
    case 'upcoming':
      return { due: filter }
    case 'high':
    case 'medium':
    case 'low':
      return { priority: filter }
    default:
      return {}
  }
}

/**
 * Owns all task-list data for the My Tasks page: fetching, search/filter
 * state and the create/update/delete/complete mutations.
 *
 * Filtering and searching are delegated to the backend (no client-side
 * pseudo-filtering) and ownership is enforced server-side.
 */
export function useTasks() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [reloadToken, setReloadToken] = useState(0)
  // Reference instant captured on each successful fetch (never during render).
  const [now, setNow] = useState(null)

  // Monotonic id so a slow response can never overwrite a newer one.
  const requestIdRef = useRef(0)

  // Fetch whenever the filter, the debounced search or a reload changes.
  useEffect(() => {
    const params = { ...filterToParams(filter), sort: DEFAULT_SORT }

    if (debouncedSearch) {
      params.search = debouncedSearch
    }

    const requestId = ++requestIdRef.current
    let isActive = true

    taskService
      .listTasks(params)
      .then((list) => {
        if (!isActive || requestId !== requestIdRef.current) return
        setTasks(list)
        setNow(Date.now())
        setError('')
      })
      .catch((err) => {
        if (!isActive || requestId !== requestIdRef.current) return
        setError(getApiErrorMessage(err, 'Unable to load your tasks right now.'))
      })
      .finally(() => {
        if (isActive && requestId === requestIdRef.current) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [filter, debouncedSearch, reloadToken])

  // Debounce the search box so we only query once the user pauses typing.
  useEffect(() => {
    const next = search.trim()

    if (next === debouncedSearch) {
      return
    }

    const handle = setTimeout(() => {
      setIsLoading(true)
      setDebouncedSearch(next)
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(handle)
  }, [search, debouncedSearch])

  // Re-run the current query (used by the retry button - shows the loader).
  const refresh = useCallback(() => {
    setIsLoading(true)
    setError('')
    setReloadToken((token) => token + 1)
  }, [])

  const changeFilter = useCallback(
    (next) => {
      if (next === filter) {
        return
      }

      setIsLoading(true)
      setError('')
      setFilter(next)
    },
    [filter],
  )

  // Re-run the current query silently (used after a mutation).
  const reload = useCallback(() => {
    setReloadToken((token) => token + 1)
  }, [])

  const createTask = useCallback(
    async (payload) => {
      const task = await taskService.createTask(payload)
      reload()
      return task
    },
    [reload],
  )

  const updateTask = useCallback(
    async (id, payload) => {
      const task = await taskService.updateTask(id, payload)
      reload()
      return task
    },
    [reload],
  )

  const deleteTask = useCallback(
    async (id) => {
      await taskService.deleteTask(id)
      reload()
    },
    [reload],
  )

  const toggleTask = useCallback(
    async (task) => {
      const updated = task.completed
        ? await taskService.reopenTask(task.id)
        : await taskService.completeTask(task.id)

      reload()
      return updated
    },
    [reload],
  )

  return {
    tasks,
    isLoading,
    error,
    now,
    search,
    setSearch,
    filter,
    setFilter: changeFilter,
    refresh,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
  }
}
