/**
 * Friendly placeholder shown when a list or section has no content yet.
 * Takes an optional icon, a message and an optional call-to-action node.
 */
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background text-muted">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}

      {title && (
        <h2 className="mt-4 text-section-title font-semibold text-ink">
          {title}
        </h2>
      )}

      {description && (
        <p className="mt-1 max-w-sm text-supporting text-muted">
          {description}
        </p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
