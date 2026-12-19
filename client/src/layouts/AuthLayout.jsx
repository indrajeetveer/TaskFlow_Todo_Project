import { CalendarDays, CheckCircle2, ListChecks, Zap } from 'lucide-react'

const HIGHLIGHTS = [
  { icon: CheckCircle2, text: 'Plan tasks with clear priorities and due dates' },
  { icon: CalendarDays, text: 'See your week and month at a glance' },
  { icon: Zap, text: 'Stay focused and finish what matters' },
]

function BrandMark({ variant = 'solid' }) {
  const wrapper =
    variant === 'solid'
      ? 'bg-primary text-white'
      : 'bg-white/15 text-white'

  return (
    <span className="flex items-center gap-3">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${wrapper}`}
      >
        <ListChecks className="h-5 w-5" aria-hidden="true" />
      </span>
      <span
        className={`text-section-title font-semibold ${
          variant === 'solid' ? 'text-ink' : 'text-white'
        }`}
      >
        TaskFlow
      </span>
    </span>
  )
}

/**
 * Shared shell for the Login and Register pages.
 *
 * Large screens get a branded panel beside a centred form card; smaller
 * screens collapse to the form only so the pages stay focused and responsive.
 */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-2">
      <aside className="hidden bg-primary p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <BrandMark variant="ghost" />

        <div className="max-w-sm">
          <h2 className="text-page-title font-semibold leading-tight">
            Organise your day, finish what matters.
          </h2>
          <p className="mt-3 text-supporting text-white/80">
            TaskFlow helps you capture, prioritise and complete your work
            without the clutter.
          </p>

          <ul className="mt-8 flex flex-col gap-4">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 text-supporting text-white/90"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-caption text-white/70">
          &copy; {new Date().getFullYear()} TaskFlow. All rights reserved.
        </p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <BrandMark variant="solid" />
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <h1 className="text-section-title font-semibold text-ink">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-supporting text-muted">{subtitle}</p>
            )}

            <div className="mt-6">{children}</div>
          </div>

          {footer && (
            <div className="mt-6 text-center text-supporting text-muted">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
