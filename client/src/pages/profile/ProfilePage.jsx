import { useCallback, useEffect, useRef, useState } from 'react'
import { Mail, RefreshCw, Save, TriangleAlert, User } from 'lucide-react'
import Card from '../../components/common/Card.jsx'
import Button from '../../components/common/Button.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import FormAlert from '../../components/auth/FormAlert.jsx'
import TextField from '../../components/auth/TextField.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { getProfile, updateProfile } from '../../services/userService.js'
import { getApiErrorMessage } from '../../utils/getApiErrorMessage.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Two-letter initials for the avatar, falling back to a single character. */
function getInitials(name) {
  const trimmed = (name ?? '').trim()

  if (!trimmed) {
    return 'U'
  }

  return trimmed
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

/** "Member since" label from the profile's createdAt, or null if unusable. */
function formatMemberSince(value) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

function ProfileSkeleton() {
  return (
    <Card className="max-w-2xl">
      <div role="status" aria-label="Loading profile">
        <span className="sr-only">Loading profile</span>
        <div className="flex items-center gap-4">
          <span className="h-14 w-14 shrink-0 animate-pulse rounded-full bg-background" />
          <div className="space-y-2">
            <span className="block h-4 w-40 animate-pulse rounded bg-background" />
            <span className="block h-3 w-56 animate-pulse rounded bg-background" />
          </div>
        </div>
        <div className="mt-6 space-y-5">
          <span className="block h-11 w-full animate-pulse rounded-lg bg-background" />
          <span className="block h-11 w-full animate-pulse rounded-lg bg-background" />
        </div>
      </div>
    </Card>
  )
}

export default function ProfilePage() {
  const { updateUser } = useAuth()

  const [values, setValues] = useState({ name: '', email: '' })
  const [memberSince, setMemberSince] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Prevents the duplicate fetch React StrictMode triggers in development.
  const loadedRef = useRef(false)

  const load = useCallback(async () => {
    try {
      const profile = await getProfile()

      if (profile) {
        setValues({ name: profile.name ?? '', email: profile.email ?? '' })
        setMemberSince(profile.createdAt ?? null)
      }

      setLoadError('')
    } catch (err) {
      setLoadError(
        getApiErrorMessage(err, 'Unable to load your profile right now.'),
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (loadedRef.current) {
      return
    }

    loadedRef.current = true
    load()
  }, [load])

  const retry = () => {
    setIsLoading(true)
    setLoadError('')
    load()
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) =>
      previous[name] ? { ...previous, [name]: undefined } : previous,
    )
    setFormError('')
    setSuccessMessage('')
  }

  const validate = () => {
    const nextErrors = {}
    const name = values.name.trim()
    const email = values.email.trim()

    if (!name) {
      nextErrors.name = 'Name is required'
    }

    if (!email) {
      nextErrors.email = 'Email is required'
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Enter a valid email address'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    // Guard against duplicate submissions.
    if (isSaving) {
      return
    }

    setFormError('')
    setSuccessMessage('')

    if (!validate()) {
      return
    }

    setIsSaving(true)

    try {
      const updated = await updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
      })

      // The backend normalises the email (lower-case) and trims the name, so
      // reflect exactly what was saved.
      const nextName = updated?.name ?? values.name.trim()
      const nextEmail = updated?.email ?? values.email.trim()

      setValues({ name: nextName, email: nextEmail })
      updateUser({ name: nextName, email: nextEmail })
      setSuccessMessage('Your profile has been updated.')
    } catch (err) {
      setFormError(
        getApiErrorMessage(
          err,
          'Unable to update your profile. Please try again.',
        ),
      )
    } finally {
      setIsSaving(false)
    }
  }

  const memberSinceLabel = formatMemberSince(memberSince)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage the name and email associated with your account."
      />

      {isLoading ? (
        <ProfileSkeleton />
      ) : loadError ? (
        <Card className="flex max-w-2xl flex-col items-center gap-3 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-priority-high-bg text-priority-high-text">
            <TriangleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-section-title font-semibold text-ink">
              Could not load your profile
            </h2>
            <p className="mt-1 max-w-sm text-supporting text-muted">
              {loadError}
            </p>
          </div>
          <Button variant="outline" icon={RefreshCw} onClick={retry}>
            Retry
          </Button>
        </Card>
      ) : (
        <Card className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-section-title font-semibold text-primary"
              aria-hidden="true"
            >
              {getInitials(values.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-section-title font-semibold text-ink">
                {values.name || 'Your account'}
              </p>
              <p className="truncate text-supporting text-muted">
                {values.email}
              </p>
              {memberSinceLabel && (
                <p className="mt-0.5 text-caption text-muted">
                  Member since {memberSinceLabel}
                </p>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 space-y-4 border-t border-border pt-6"
          >
            <FormAlert message={formError} />
            <FormAlert message={successMessage} tone="success" />

            <TextField
              id="profile-name"
              name="name"
              label="Full name"
              icon={User}
              value={values.name}
              onChange={handleChange}
              error={errors.name}
              autoComplete="name"
              placeholder="Jane Doe"
              disabled={isSaving}
            />

            <TextField
              id="profile-email"
              name="email"
              label="Email"
              type="email"
              icon={Mail}
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              autoComplete="email"
              placeholder="you@example.com"
              disabled={isSaving}
            />

            <div className="flex justify-end pt-1">
              <Button
                type="submit"
                icon={Save}
                isLoading={isSaving}
                disabled={isSaving}
              >
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
