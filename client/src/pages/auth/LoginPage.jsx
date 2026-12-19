import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2, Lock, Mail } from 'lucide-react'
import FormAlert from '../../components/auth/FormAlert.jsx'
import TextField from '../../components/auth/TextField.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import AuthLayout from '../../layouts/AuthLayout.jsx'
import { getApiErrorMessage } from '../../utils/getApiErrorMessage.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Where to return after a successful sign-in. ProtectedRoute stores the
  // originally requested location in state.from when it redirects here.
  const from = location.state?.from
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/dashboard'

  const [values, setValues] = useState({ email: '', password: '' })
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
    const email = values.email.trim()

    if (!email) {
      nextErrors.email = 'Email is required'
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Enter a valid email address'
    }

    if (!values.password) {
      nextErrors.password = 'Password is required'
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
      await login({ email: values.email.trim(), password: values.password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setFormError(
        getApiErrorMessage(error, 'Unable to sign in. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your tasks."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-primary hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={formError} />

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
          autoComplete="current-password"
          placeholder="Enter your password"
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
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
