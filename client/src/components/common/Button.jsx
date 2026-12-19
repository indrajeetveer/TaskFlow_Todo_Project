import { Loader2 } from 'lucide-react'

/**
 * Shared action button.
 *
 * Variants map onto the existing TaskFlow tokens so the whole app stays
 * visually consistent. When `isLoading` is set the button shows a spinner and
 * is automatically disabled to prevent duplicate submissions.
 */
const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary/90',
  secondary: 'bg-accent text-white hover:bg-accent/90',
  outline: 'border border-border bg-surface text-ink hover:bg-background',
  danger: 'bg-priority-high-text text-white hover:bg-priority-high-text/90',
}

const SIZES = {
  sm: 'h-9 px-3 text-supporting',
  md: 'h-10 px-4 text-body',
  lg: 'h-11 px-5 text-body',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  isLoading = false,
  disabled = false,
  icon: Icon,
  className = '',
  children,
  ...rest
}) {
  const isDisabled = disabled || isLoading

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant] ?? VARIANTS.primary,
        SIZES[size] ?? SIZES.md,
        className,
      ].join(' ')}
      {...rest}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden="true" />
      )}
      {children}
    </button>
  )
}
