import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { TriangleAlert, X } from 'lucide-react'
import Button from './Button.jsx'

/**
 * Reusable confirmation dialog for destructive or irreversible actions.
 *
 * Controlled via `open`; the caller decides what `onConfirm` does and can pass
 * `isConfirming` to show the busy state while the action runs. Closes on
 * Escape or a backdrop click, and moves focus into the dialog when it opens.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
  isConfirming = false,
  tone = 'danger',
}) {
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!open) {
      return
    }

    dialogRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isConfirming) {
        onClose?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, isConfirming, onClose])

  if (!open) {
    return null
  }

  const iconTone =
    tone === 'danger'
      ? 'bg-priority-high-bg text-priority-high-text'
      : 'bg-background text-primary'

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-ink/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="relative w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-lg focus:outline-none"
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconTone}`}
          >
            <TriangleAlert className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <h2
              id="confirm-dialog-title"
              className="text-section-title font-semibold text-ink"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-supporting text-muted">{description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isConfirming}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:text-ink disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isConfirming}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isConfirming}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
