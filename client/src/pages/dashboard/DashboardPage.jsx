import {
  ArrowRight,
  CalendarClock,
  CircleCheckBig,
  ClipboardList,
  Clock,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button.jsx'
import Card from '../../components/common/Card.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { useDashboardData } from '../../hooks/useDashboardData.js'

// The four headline numbers. `key` indexes into the stats returned by
// useDashboardData, so the labels and the calculation stay in sync.
const SUMMARY_CARDS = [
  { key: 'total', label: 'Total Tasks', icon: ClipboardList, tone: 'primary' },
  { key: 'pending', label: 'Pending Tasks', icon: Clock, tone: 'primary' },
  {
    key: 'completed',
    label: 'Completed Tasks',
    icon: CircleCheckBig,
    tone: 'accent',
  },
  { key: 'overdue', label: 'Overdue Tasks', icon: TriangleAlert, tone: 'danger' },
]

const TONE_STYLES = {
  primary: 'bg-primary/10 text-primary',
  accent: 'bg-accent/10 text-accent',
  danger: 'bg-priority-high-bg text-priority-high-text',
}

const PRIORITY_STYLES = {
  high: 'bg-priority-high-bg text-priority-high-text',
  medium: 'bg-priority-medium-bg text-priority-medium-text',
  low: 'bg-priority-low-bg text-priority-low-text',
}

const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' }

/**
 * Format an ISO due date for display, or return null when there is none.
 */
function formatDueDate(value) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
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

function StatusBadge({ completed }) {
  if (completed) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent/10 px-2.5 py-0.5 text-caption font-medium text-accent">
        <CircleCheckBig className="h-3.5 w-3.5" aria-hidden="true" />
        Completed
      </span>
    )
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-background px-2.5 py-0.5 text-caption font-medium text-muted">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      Pending
    </span>
  )
}

/**
 * Small centred message used when a dashboard section has nothing to show.
 */
function SectionEmpty({ icon: Icon, children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-muted">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-supporting text-muted">{children}</p>
    </div>
  )
}

function SummaryCard({ label, value, icon: Icon, tone, isLoading }) {
  return (
    <Card className="flex items-center gap-4">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${TONE_STYLES[tone] ?? TONE_STYLES.primary}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <p className="text-supporting font-medium text-muted">{label}</p>
        {isLoading ? (
          <span
            className="mt-1 block h-7 w-12 animate-pulse rounded bg-background"
            aria-hidden="true"
          />
        ) : (
          <p className="text-2xl font-semibold text-ink">{value}</p>
        )}
      </div>
    </Card>
  )
}

function TaskRow({ task, now }) {
  const due = formatDueDate(task.dueDate)
  const dueTime = task.dueDate ? new Date(task.dueDate).getTime() : null
  const isOverdue =
    !task.completed && now !== null && dueTime !== null && dueTime < now

  return (
    <li className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <p
          className={`truncate text-body font-medium ${task.completed ? 'text-muted line-through' : 'text-ink'}`}
        >
          {task.title}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-caption text-muted">
          <PriorityBadge priority={task.priority} />
          <span className={isOverdue ? 'font-medium text-priority-high-text' : ''}>
            {due ? `Due ${due}` : 'No due date'}
          </span>
        </div>
      </div>

      <StatusBadge completed={task.completed} />
    </li>
  )
}

function UpcomingRow({ task }) {
  return (
    <li className="flex items-start justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="truncate text-body font-medium text-ink">{task.title}</p>
        <p className="mt-1 text-caption text-muted">{formatDueDate(task.dueDate)}</p>
      </div>
      <PriorityBadge priority={task.priority} />
    </li>
  )
}

function SkeletonRows({ rows = 3 }) {
  return (
    <ul className="divide-y divide-border" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <li key={index} className="space-y-2 py-4">
          <span className="block h-4 w-2/3 animate-pulse rounded bg-background" />
          <span className="block h-3 w-1/3 animate-pulse rounded bg-background" />
        </li>
      ))}
    </ul>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { recentTasks, stats, now, isLoading, error, refresh } =
    useDashboardData()

  const header = (
    <PageHeader
      title="Overview"
      description="A snapshot of your tasks and what needs your attention."
    />
  )

  if (error) {
    return (
      <div className="space-y-6">
        {header}

        <Card className="flex flex-col items-center gap-4 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-priority-high-bg text-priority-high-text">
            <TriangleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-section-title font-semibold text-ink">
              We couldn&apos;t load your dashboard
            </h2>
            <p className="mt-1 text-supporting text-muted">{error}</p>
          </div>
          <Button variant="outline" icon={RefreshCw} onClick={refresh}>
            Try again
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {header}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SUMMARY_CARDS.map((card) => (
          <SummaryCard
            key={card.key}
            label={card.label}
            value={stats[card.key]}
            icon={card.icon}
            tone={card.tone}
            isLoading={isLoading}
          />
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <h2 className="text-section-title font-semibold text-ink">
              Recent Tasks
            </h2>
            <SkeletonRows />
          </Card>
          <Card>
            <h2 className="text-section-title font-semibold text-ink">Upcoming</h2>
            <SkeletonRows rows={2} />
          </Card>
        </div>
      ) : stats.total === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No tasks yet"
          description="Once you create tasks, your overview will show your progress, deadlines and priorities here."
          action={
            <Button
              variant="primary"
              icon={ArrowRight}
              onClick={() => navigate('/tasks')}
            >
              Go to My Tasks
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent tasks */}
          <Card padded={false} className="lg:col-span-2">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <h2 className="text-section-title font-semibold text-ink">
                Recent Tasks
              </h2>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 rounded text-supporting font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 hover:underline"
              >
                View all
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="px-5 py-2">
              {recentTasks.length > 0 ? (
                <ul className="divide-y divide-border">
                  {recentTasks.map((task) => (
                    <TaskRow key={task.id} task={task} now={now} />
                  ))}
                </ul>
              ) : (
                <SectionEmpty icon={ClipboardList}>
                  You have no recent tasks to show.
                </SectionEmpty>
              )}
            </div>
          </Card>

          {/* Upcoming tasks */}
          <Card padded={false}>
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-section-title font-semibold text-ink">
                  Upcoming
                </h2>
                <p className="mt-0.5 text-caption text-muted">Due in the next 7 days</p>
              </div>
              <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-accent/10 px-2 text-body font-semibold text-accent">
                {stats.upcoming}
              </span>
            </div>

            <div className="px-5 py-2">
              {stats.upcomingTasks.length > 0 ? (
                <ul className="divide-y divide-border">
                  {stats.upcomingTasks.map((task) => (
                    <UpcomingRow key={task.id} task={task} />
                  ))}
                </ul>
              ) : (
                <SectionEmpty icon={CalendarClock}>
                  Nothing due in the next 7 days.
                </SectionEmpty>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
