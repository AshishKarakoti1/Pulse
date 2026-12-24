import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PiSpinnerGap } from 'react-icons/pi'
import { ApiError } from '../api/request'
import PasswordInput from '../components/PasswordInput'
import { useLogin } from '../hooks/useAuth'
import AuthLayout from '../layouts/AuthLayout'

type Errors = { email?: string; password?: string; message?: string }

const inputStyle = 'h-11 w-full rounded-control border border-control-border bg-surface px-3 text-base aria-invalid:border-negative sm:text-sm'

export default function Login() {
  const navigate = useNavigate()
  const login = useLogin()
  const [errors, setErrors] = useState<Errors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (login.isPending) return

    const form = event.currentTarget
    const emailInput = form.querySelector<HTMLInputElement>('#email')!
    const passwordInput = form.querySelector<HTMLInputElement>('#password')!
    const email = emailInput.value.trim()
    const password = passwordInput.value
    const issues: Errors = {}

    if (!email || emailInput.validity.typeMismatch) issues.email = 'Enter a valid email address.'
    if (!password) issues.password = 'Enter your password.'
    setErrors(issues)
    if (issues.email || issues.password) {
      const first = issues.email ? emailInput : passwordInput
      first.focus()
      return
    }

    login.mutate({ email, password }, {
      onSuccess: () => navigate('/websites', { replace: true }),
      onError: (error) => {
        if (error instanceof ApiError && error.errors.length) {
          const email = error.errors.find((issue) => issue.field === 'email')?.message
          const password = error.errors.find((issue) => issue.field === 'password')?.message
          if (email || password) {
            setErrors({ email, password })
            return
          }
        }
        setErrors({ message: error.message })
      },
    })
  }

  return (
    <AuthLayout title="Welcome back">
      <form noValidate onSubmit={handleSubmit} className="space-y-5" aria-busy={login.isPending}>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">Email address</label>
          <input
            id="email" name="email" type="email" required maxLength={254}
            autoComplete="username" readOnly={login.isPending} className={inputStyle}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            onChange={() => setErrors(({ password }) => ({ password }))}
          />
          {errors.email && (
            <p id="email-error" role="alert" className="mt-1.5 text-[13px] text-negative">{errors.email}</p>
          )}
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
          <PasswordInput
            id="password" name="password" label="Password" required maxLength={128}
            autoComplete="current-password" readOnly={login.isPending} className={inputStyle}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
            onChange={() => setErrors(({ email }) => ({ email }))}
          />
          {errors.password && (
            <p id="password-error" role="alert" className="mt-1.5 text-[13px] text-negative">{errors.password}</p>
          )}
        </div>
        {errors.message && <p role="alert" className="text-sm text-negative">{errors.message}</p>}
        <button type="submit" disabled={login.isPending}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-control bg-action text-sm font-medium text-action-text hover:bg-action-hover disabled:opacity-70">
          {login.isPending && <PiSpinnerGap className="motion-safe:animate-spin" size={18} aria-hidden="true" />}
          {login.isPending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-secondary">
        Don't have an account?{' '}
        <Link className="font-medium text-accent hover:underline" to="/register">Create account</Link>
      </p>
    </AuthLayout>
  )
}
