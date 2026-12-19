import Task, { PRIORITIES } from '../models/task.model.js'
import { ApiError } from '../utils/ApiError.js'

const MAX_TITLE_LENGTH = 120
const MAX_DESCRIPTION_LENGTH = 1000
const DEFAULT_PRIORITY = 'medium'

// A standard 24-character hex ObjectId. Used to reject malformed ids early.
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/

// Allowed values for the list endpoint's query parameters.
const STATUS_FILTERS = ['pending', 'completed']
const DUE_FILTERS = ['overdue', 'upcoming', 'today', 'no-date']
const SORT_FILTERS = ['newest', 'oldest', 'dueDate', 'priority']

// Mongo sort specs for each supported option. `priority` is applied in memory
// because it needs High -> Medium -> Low (not the stored alphabetical order).
const SORT_SPECS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1 },
}

const DEFAULT_SORT = { createdAt: -1 }

// Lower rank sorts first, giving High -> Medium -> Low.
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }

const UPCOMING_WINDOW_DAYS = 7
const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * Guard against malformed task ids. Invalid ids are a client error (400),
 * never an internal error.
 */
function assertValidObjectId(id) {
  if (!OBJECT_ID_PATTERN.test(String(id))) {
    throw ApiError.badRequest('Invalid task id')
  }
}

/**
 * Build the safe, public representation of a task.
 */
function toPublicTask(task) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate,
    completed: task.completed,
    userId: task.userId.toString(),
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  }
}

/**
 * Validate and normalise the payload for creating a task.
 * Only whitelisted fields are read - any client-supplied userId is ignored.
 */
function parseCreatePayload(body = {}) {
  const { title, description, priority, dueDate } = body

  if (typeof title !== 'string' || title.trim().length === 0) {
    throw ApiError.badRequest('Title is required')
  }

  const trimmedTitle = title.trim()

  if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    throw ApiError.badRequest(
      `Title cannot exceed ${MAX_TITLE_LENGTH} characters`,
    )
  }

  if (description !== undefined && typeof description !== 'string') {
    throw ApiError.badRequest('Description must be a string')
  }

  const trimmedDescription = (description ?? '').trim()

  if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
    throw ApiError.badRequest(
      `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters`,
    )
  }

  const parsedPriority = priority ?? DEFAULT_PRIORITY

  if (!PRIORITIES.includes(parsedPriority)) {
    throw ApiError.badRequest('Priority must be one of: low, medium, high')
  }

  let parsedDueDate = null

  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    const date = new Date(dueDate)

    if (Number.isNaN(date.getTime())) {
      throw ApiError.badRequest('dueDate must be a valid date')
    }

    parsedDueDate = date
  }

  return {
    title: trimmedTitle,
    description: trimmedDescription,
    priority: parsedPriority,
    dueDate: parsedDueDate,
  }
}

/**
 * Validate and normalise the payload for updating a task.
 * Only title, description, priority and dueDate are ever accepted, so _id,
 * userId, completed and timestamps cannot be mass-assigned through this route.
 */
function parseUpdatePayload(body = {}) {
  const updates = {}
  const { title, description, priority, dueDate } = body

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      throw ApiError.badRequest('Title cannot be empty')
    }

    const trimmedTitle = title.trim()

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      throw ApiError.badRequest(
        `Title cannot exceed ${MAX_TITLE_LENGTH} characters`,
      )
    }

    updates.title = trimmedTitle
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      throw ApiError.badRequest('Description must be a string')
    }

    const trimmedDescription = description.trim()

    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      throw ApiError.badRequest(
        `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters`,
      )
    }

    updates.description = trimmedDescription
  }

  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) {
      throw ApiError.badRequest('Priority must be one of: low, medium, high')
    }

    updates.priority = priority
  }

  if (dueDate !== undefined) {
    if (dueDate === null || dueDate === '') {
      updates.dueDate = null
    } else {
      const date = new Date(dueDate)

      if (Number.isNaN(date.getTime())) {
        throw ApiError.badRequest('dueDate must be a valid date')
      }

      updates.dueDate = date
    }
  }

  if (Object.keys(updates).length === 0) {
    throw ApiError.badRequest('No valid fields provided to update')
  }

  return updates
}

/**
 * Escape user-provided text so it can be used safely inside a RegExp,
 * preventing regex-injection from the `search` query parameter.
 */
function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Translate the list endpoint's query parameters into a Mongo filter.
 *
 * All date logic uses the server's local clock (see the "today" boundaries),
 * and every filter is later AND-ed with { userId: req.user.id } by the caller.
 */
function buildListFilter(query = {}) {
  const { search, priority, status, due } = query
  const filter = {}

  // Text search across title and description (case-insensitive).
  if (search !== undefined) {
    const term = String(search).trim()

    if (term) {
      const pattern = new RegExp(escapeRegExp(term), 'i')
      filter.$or = [{ title: pattern }, { description: pattern }]
    }
  }

  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) {
      throw ApiError.badRequest(
        'Invalid priority. Use one of: low, medium, high',
      )
    }

    filter.priority = priority
  }

  if (status !== undefined && !STATUS_FILTERS.includes(status)) {
    throw ApiError.badRequest('Invalid status. Use one of: pending, completed')
  }

  if (due !== undefined && !DUE_FILTERS.includes(due)) {
    throw ApiError.badRequest(
      'Invalid due filter. Use one of: overdue, upcoming, today, no-date',
    )
  }

  // The `completed` constraint can arrive from both `status` and `due`, so
  // collect every constraint and combine them with $and to avoid overriding.
  const completedConditions = []

  const now = new Date()

  if (due === 'overdue') {
    // Past due and definitely not finished.
    filter.dueDate = { $ne: null, $lt: now }
    completedConditions.push({ completed: false })
  } else if (due === 'upcoming') {
    // Due in the future, within the next seven days, and still pending.
    const windowEnd = new Date(now.getTime() + UPCOMING_WINDOW_DAYS * MS_PER_DAY)
    filter.dueDate = { $gt: now, $lte: windowEnd }
    completedConditions.push({ completed: false })
  } else if (due === 'today') {
    // Any time within the current local calendar day (completed or pending).
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(now)
    endOfDay.setHours(23, 59, 59, 999)
    filter.dueDate = { $gte: startOfDay, $lte: endOfDay }
  } else if (due === 'no-date') {
    filter.dueDate = null
  }

  if (status === 'pending') {
    completedConditions.push({ completed: false })
  } else if (status === 'completed') {
    completedConditions.push({ completed: true })
  }

  if (completedConditions.length === 1) {
    Object.assign(filter, completedConditions[0])
  } else if (completedConditions.length > 1) {
    filter.$and = completedConditions
  }

  return filter
}

/**
 * POST /api/tasks
 * Create a task owned by the authenticated user.
 */
export async function createTask(req, res) {
  const payload = parseCreatePayload(req.body)

  // Ownership ALWAYS comes from the verified token, never the request body.
  const task = await Task.create({ ...payload, userId: req.user.id })

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task: toPublicTask(task) },
  })
}

/**
 * GET /api/tasks
 * List only the authenticated user's tasks. Supports search, priority,
 * status, due-date filtering and sorting. Newest first by default.
 */
export async function getTasks(req, res) {
  const { sort } = req.query

  if (sort !== undefined && !SORT_FILTERS.includes(sort)) {
    throw ApiError.badRequest(
      'Invalid sort option. Use one of: newest, oldest, dueDate, priority',
    )
  }

  const filter = buildListFilter(req.query)

  // Ownership is always enforced here, regardless of any client parameters.
  const scopedFilter = { ...filter, userId: req.user.id }

  const sortSpec = SORT_SPECS[sort] ?? DEFAULT_SORT

  const tasks = await Task.find(scopedFilter).sort(sortSpec)

  // Priority order (High -> Medium -> Low) cannot be expressed as a plain
  // Mongo sort on the stored strings, so apply it in memory.
  if (sort === 'priority') {
    tasks.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
  }

  res.status(200).json({
    success: true,
    message: 'Tasks retrieved successfully',
    data: { tasks: tasks.map(toPublicTask) },
  })
}

/**
 * GET /api/tasks/:id
 * Fetch a single task scoped to the authenticated user.
 */
export async function getTaskById(req, res) {
  const { id } = req.params
  assertValidObjectId(id)

  const task = await Task.findOne({ _id: id, userId: req.user.id })

  if (!task) {
    throw ApiError.notFound('Task not found')
  }

  res.status(200).json({
    success: true,
    message: 'Task retrieved successfully',
    data: { task: toPublicTask(task) },
  })
}

/**
 * PUT /api/tasks/:id
 * Update allowed fields on a task owned by the authenticated user.
 */
export async function updateTask(req, res) {
  const { id } = req.params
  assertValidObjectId(id)

  const updates = parseUpdatePayload(req.body)

  const task = await Task.findOneAndUpdate(
    { _id: id, userId: req.user.id },
    { $set: updates },
    { new: true, runValidators: true },
  )

  if (!task) {
    throw ApiError.notFound('Task not found')
  }

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: { task: toPublicTask(task) },
  })
}

/**
 * DELETE /api/tasks/:id
 * Delete a task owned by the authenticated user.
 */
export async function deleteTask(req, res) {
  const { id } = req.params
  assertValidObjectId(id)

  const task = await Task.findOneAndDelete({ _id: id, userId: req.user.id })

  if (!task) {
    throw ApiError.notFound('Task not found')
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: { task: toPublicTask(task) },
  })
}

/**
 * PATCH /api/tasks/:id/complete
 * Mark a task owned by the authenticated user as completed.
 */
export async function completeTask(req, res) {
  const { id } = req.params
  assertValidObjectId(id)

  const task = await Task.findOneAndUpdate(
    { _id: id, userId: req.user.id },
    { $set: { completed: true } },
    { new: true, runValidators: true },
  )

  if (!task) {
    throw ApiError.notFound('Task not found')
  }

  res.status(200).json({
    success: true,
    message: 'Task marked as completed',
    data: { task: toPublicTask(task) },
  })
}

/**
 * PATCH /api/tasks/:id/reopen
 * Mark a task owned by the authenticated user as not completed.
 */
export async function reopenTask(req, res) {
  const { id } = req.params
  assertValidObjectId(id)

  const task = await Task.findOneAndUpdate(
    { _id: id, userId: req.user.id },
    { $set: { completed: false } },
    { new: true, runValidators: true },
  )

  if (!task) {
    throw ApiError.notFound('Task not found')
  }

  res.status(200).json({
    success: true,
    message: 'Task reopened',
    data: { task: toPublicTask(task) },
  })
}
