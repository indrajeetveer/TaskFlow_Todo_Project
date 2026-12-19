import { useCallback, useState } from 'react'
import { getApiErrorMessage } from '../utils/getApiErrorMessage.js'

/**
 * Shared task mutation UI state for the Weekly Board and Calendar pages.
 *
 * Centralises the create/edit dialog, the delete confirmation and the
 * complete/reopen in-flight guard so both views behave identically and no
 * page duplicates this logic. The actual requests come from the task service
 * (passed in via the task action functions) - this hook owns no API layer.
 */
export function useTaskActions({ createTask, updateTask, deleteTask, toggleTask }) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  // ISO string used to pre-fill the due date when creating (e.g. a calendar day).
  const [formSeedDate, setFormSeedDate] = useState(null)

  const [taskToDelete, setTaskToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const [togglingId, setTogglingId] = useState(null)
  const [actionError, setActionError] = useState('')

  const openCreate = useCallback((seedDate = null) => {
    setEditingTask(null)
    setFormSeedDate(seedDate)
    setIsFormOpen(true)
  }, [])

  const openEdit = useCallback((task) => {
    setEditingTask(task)
    setFormSeedDate(null)
    setIsFormOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setIsFormOpen(false)
    setEditingTask(null)
    setFormSeedDate(null)
  }, [])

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

  const requestDelete = useCallback((task) => {
    setActionError('')
    setTaskToDelete(task)
  }, [])

  const dismissDelete = useCallback(() => {
    if (!isDeleting) {
      setTaskToDelete(null)
    }
  }, [isDeleting])

  const confirmDelete = useCallback(async () => {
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
  }, [taskToDelete, isDeleting, deleteTask])

  const handleToggle = useCallback(
    async (task) => {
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
    },
    [togglingId, toggleTask],
  )

  return {
    isFormOpen,
    editingTask,
    formSeedDate,
    openCreate,
    openEdit,
    closeForm,
    handleSubmit,
    taskToDelete,
    isDeleting,
    requestDelete,
    dismissDelete,
    confirmDelete,
    togglingId,
    handleToggle,
    actionError,
  }
}
