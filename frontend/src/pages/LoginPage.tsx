import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import AuthShell from '../components/AuthShell'
import Button from '../components/Button'
import Field from '../components/Field'
import { MESSAGES, ROUTES } from '../constants/app'
import { INPUT_CLASS } from '../constants/styles'
import { useAuth } from '../context/authContext'
import { getErrorMessage } from '../utils/errors'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError(MESSAGES.emailRequired)
      return
    }

    if (!password) {
      setError(MESSAGES.passwordRequired)
      return
    }

    setSubmitting(true)

    try {
      await login(email.trim(), password)
      navigate(ROUTES.readings)
    } catch (caught) {
      setError(getErrorMessage(caught, MESSAGES.loadError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see your readings and reports."
      footer={
        <span>
          New to Sweety?{' '}
          <Link to={ROUTES.register} className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? <Alert message={error} /> : null}
        <Field label="Email address" htmlFor="login-email">
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={INPUT_CLASS}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Password" htmlFor="login-password">
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={INPUT_CLASS}
            placeholder="Enter your password"
          />
        </Field>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>
    </AuthShell>
  )
}
