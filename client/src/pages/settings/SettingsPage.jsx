import { useState } from 'react'
import { KeyRound, Lock } from 'lucide-react'
import Button from '../../components/common/Button.jsx'
import Card from '../../components/common/Card.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import FormAlert from '../../components/auth/FormAlert.jsx'
import TextField from '../../components/auth/TextField.jsx'
import { changePassword } from '../../services/userService.js'
import { getApiErrorMessage } from '../../utils/getApiErrorMessage.js'

// Mirrors the backend minimum (server/src/controllers/user.controller.js).
const MIN_PASSWORD_LENGTH = 8

const EMPTY_VALUES = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

export default function SettingsPage() {
  const [values, setValues] = useState(EMPTY_VALUES)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    if (!values.currentPassword) {
      nextErrors.currentPassword = 'Current password is required'
    }

    if (!values.newPassword) {
      nextErrors.newPassword = 'New password is required'
    } else if (values.newPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.newPassword = `New password must be at least ${MIN_PASSWORD_LENGTH} characters`
    } else if (values.newPassword === values.currentPassword) {
      nextErrors.newPassword = 'New password must differ from the current one'
    }

    if (!values.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password'
    } else if (values.confirmPassword !== values.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    // Guard against duplicate submissions.
    if (isSubmitting) {
      return
    }

    setFormError('')
    setSuccessMessage('')

    if (!validate()) {
      return
    }

    setIsSubmitting(true)

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })

      // Clear every password field from component state after a success.
      setValues(EMPTY_VALUES)
      setErrors({})
      setSuccessMessage('Your password has been changed successfully.')
    } catch (err) {
      setFormError(
        getApiErrorMessage(
          err,
          'Unable to change your password. Please try again.',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account security."
      />

      <Card className="max-w-2xl">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-section-title font-semibold text-ink">
              Change password
            </h2>
            <p className="mt-1 text-supporting text-muted">
              Enter your current password, then choose a new one with at least{' '}
              {MIN_PASSWORD_LENGTH} characters.
            </p>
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
            id="current-password"
            name="currentPassword"
            label="Current password"
            type="password"
            icon={Lock}
            value={values.currentPassword}
            onChange={handleChange}
            error={errors.currentPassword}
            autoComplete="current-password"
            placeholder="Enter your current password"
            disabled={isSubmitting}
          />

          <TextField
            id="new-password"
            name="newPassword"
            label="New password"
            type="password"
            icon={KeyRound}
            value={values.newPassword}
            onChange={handleChange}
            error={errors.newPassword}
            autoComplete="new-password"
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            disabled={isSubmitting}
          />

          <TextField
            id="confirm-new-password"
            name="confirmPassword"
            label="Confirm new password"
            type="password"
            icon={KeyRound}
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            disabled={isSubmitting}
          />

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              icon={KeyRound}
              isLoading={isSubmitting}
              disabled={isSubmitting}
            >
              Update password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
