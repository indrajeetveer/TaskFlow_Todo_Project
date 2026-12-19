import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2, Lock, Mail, User } from 'lucide-react'
import FormAlert from '../../components/auth/FormAlert.jsx'
import TextField from '../../components/auth/TextField.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import AuthLayout from '../../layouts/AuthLayout.jsx'
import { getApiErrorMessage } from '../../utils/getApiErrorMessage.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/dashboard'

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) =>
      previous[name] ? { ...previous, [name]: undefined } : previous,
    )
    setFormError('')
  }

  const validate = () => {
    const nextErrors = {}
    const name = values.name.trim()
    const email = values.email.trim()

    if (!name) {
      nextErrors.name = 'Full name is required'
    }

    if (!email) {
      nextErrors.email = 'Email is required'
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Enter a valid email address'
    }

    if (!values.password) {
      nextErrors.password = 'Password is required'
    } else if (values.password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    }

    if (!values.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password'
    } else if (values.confirmPassword !== values.password) {
      nextErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setFormError('')

    if (!validate()) {
      return
    }

    setIsSubmitting(true)

    try {
      // The existing context registers AND signs the user in (the backend
      // returns a token with the new account), so we can redirect straight in.
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setFormError(
        getApiErrorMessage(
          error,
          'Unable to create your account. Please try again.',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organising your tasks in seconds."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={formError} />

        <TextField
          id="name"
          name="name"
          label="Full name"
          icon={User}
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
          placeholder="Jane Doe"
          disabled={isSubmitting}
        />

        <TextField
          id="email"
          name="email"
          label="Email"
          type="email"
          icon={Mail}
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          placeholder="you@example.com"
          disabled={isSubmitting}
        />

        <TextField
          id="password"
          name="password"
          label="Password"
          type="password"
          icon={Lock}
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          disabled={isSubmitting}
        />

        <TextField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          type="password"
          icon={Lock}
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-body font-medium text-white transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
