import { AlertCircle, CircleCheck } from 'lucide-react'

/**
 * Inline alert banner for forms (invalid credentials, duplicate email, network
 * failures) and for success confirmations. Renders nothing when there is no
 * message.
 *
 * `tone` picks the colour pair and the announced ARIA role:
 *   error   -> assertive "alert" + priority-high palette (default)
 *   success -> polite "status" + accent palette
 */
const TONES = {
  error: {
    role: 'alert',
    icon: AlertCircle,
    wrapper:
      'border-priority-high-text/30 bg-priority-high-bg text-priority-high-text',
  },
  success: {
    role: 'status',
    icon: CircleCheck,
    wrapper: 'border-accent/30 bg-accent/10 text-accent',
  },
}

export default function FormAlert({ message, tone = 'error' }) {
  if (!message) {
    return null
  }

  const { role, icon: Icon, wrapper } = TONES[tone] ?? TONES.error

  return (
    <div
      role={role}
      className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-supporting ${wrapper}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
