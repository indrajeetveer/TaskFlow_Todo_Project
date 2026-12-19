import { Loader2 } from 'lucide-react'

/**
 * Full-screen loading indicator used while authentication is being resolved.
 */
export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background px-4"
      role="status"
      aria-live="polite"
    >
      <span className="flex items-center gap-2 text-supporting text-muted">
        <Loader2
          className="h-5 w-5 animate-spin text-primary"
          aria-hidden="true"
        />
        {label}
      </span>
    </div>
  )
}
