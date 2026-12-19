/**
 * Standard page heading: a title, an optional supporting description and an
 * optional action area (buttons, filters, etc.) aligned to the right.
 */
export default function PageHeader({ title, description, action }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-page-title font-semibold text-ink">{title}</h1>
        {description && (
          <p className="mt-1 text-muted">{description}</p>
        )}
      </div>

      {action && (
        <div className="flex shrink-0 items-center gap-2">{action}</div>
      )}
    </div>
  )
}
