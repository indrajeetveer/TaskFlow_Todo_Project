/**
 * Surface container used for panels and content blocks.
 * Centralises the white surface, border, radius and subtle shadow so cards
 * look identical everywhere. Pass `padded={false}` for edge-to-edge content.
 */
export default function Card({
  padded = true,
  className = '',
  children,
  ...rest
}) {
  return (
    <div
      className={[
        'rounded-xl border border-border bg-surface shadow-sm',
        padded ? 'p-5 sm:p-6' : '',
        className,
      ]
        .join(' ')
        .trim()}
      {...rest}
    >
      {children}
    </div>
  )
}
