import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/**
 * Labelled text input used by the authentication forms.
 *
 * Handles the optional leading icon, inline validation messages and, when
 * type="password", a show/hide toggle. Wires up the aria attributes so screen
 * readers announce invalid fields and their error text.
 */
export default function TextField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  error,
  icon: Icon,
  autoComplete,
  placeholder,
  disabled = false,
}) {
  const [isRevealed, setIsRevealed] = useState(false)

  const isPassword = type === 'password'
  const resolvedType = isPassword && isRevealed ? 'text' : type
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-supporting font-medium text-ink">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        )}

        <input
          id={id}
          name={name ?? id}
          type={resolvedType}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className={[
            'h-11 w-full rounded-lg border bg-surface text-body text-ink transition-colors',
            'placeholder:text-muted/60 focus:outline-none focus-visible:outline-none',
            'focus:border-primary focus:ring-2 focus:ring-primary/20',
            'disabled:cursor-not-allowed disabled:bg-background disabled:text-muted',
            Icon ? 'pl-10' : 'pl-3',
            isPassword ? 'pr-11' : 'pr-3',
            error ? 'border-priority-high-text/60' : 'border-border',
          ].join(' ')}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setIsRevealed((current) => !current)}
            disabled={disabled}
            aria-label={isRevealed ? 'Hide password' : 'Show password'}
            aria-pressed={isRevealed}
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:text-ink disabled:cursor-not-allowed"
          >
            {isRevealed ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-caption text-priority-high-text">
          {error}
        </p>
      )}
    </div>
  )
}
