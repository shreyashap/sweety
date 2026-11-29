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

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError(MESSAGES.nameRequired)
      return
    }

    if (!email.trim()) {
      setError(MESSAGES.emailRequired)
      return
    }

    if (password.length < 8) {
      setError(MESSAGES.passwordTooShort)
      return
    }

    setSubmitting(true)

    try {
      await register(name.trim(), email.trim(), password)
      navigate(ROUTES.readings)
    } catch (caught) {
      setError(getErrorMessage(caught, MESSAGES.loadError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start recording readings in less than a minute."
      footer={
        <span>
          Already have an account?{' '}
          <Link to={ROUTES.login} className="font-semibold text-brand-700 hover:underline">
            Log in
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? <Alert message={error} /> : null}
        <Field label="Name" htmlFor="register-name">
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={INPUT_CLASS}
            placeholder="Your name"
          />
        </Field>
        <Field label="Email address" htmlFor="register-email">
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={INPUT_CLASS}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Password" htmlFor="register-password">
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={INPUT_CLASS}
            placeholder="At least 8 characters"
          />
        </Field>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  )
}
