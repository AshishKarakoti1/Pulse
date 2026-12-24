import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PiSpinnerGap } from 'react-icons/pi'
import type { RegisterInput } from '../api/auth'
import { ApiError } from '../api/request'
import PasswordInput from '../components/PasswordInput'
import { useRegister } from '../hooks/useAuth'
import AuthLayout from '../layouts/AuthLayout'

const fields = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', maxLength: 50 },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', maxLength: 128 },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', autoComplete: 'new-password', maxLength: 128 },
] as const

type Errors = Partial<Record<keyof RegisterInput, string>>

export default function Register() {
  const navigate = useNavigate()
  const registration = useRegister()
  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (registration.isPending) return

    const form = event.currentTarget
    const values = new FormData(form)
    const input: RegisterInput = {
      name: String(values.get('name') ?? '').trim(),
      email: String(values.get('email') ?? '').trim(),
      password: String(values.get('password') ?? ''),
      confirmPassword: String(values.get('confirmPassword') ?? ''),
    }

    const issues: Errors = {}
    if (!input.name) issues.name = 'Enter your full name.'
    if (!input.email || form.querySelector<HTMLInputElement>('#email')?.validity.typeMismatch) {
      issues.email = 'Enter a valid email address.'
    }
    if (input.password.length < 15) issues.password = 'Use at least 15 characters.'
    if (input.confirmPassword !== input.password) issues.confirmPassword = 'Passwords do not match.'

    setMessage('')
    setErrors(issues)
    const first = fields.find(({ name }) => issues[name])
    if (first) {
      form.querySelector<HTMLInputElement>('#' + first.name)?.focus()
      return
    }

    registration.mutate(input, {
      onSuccess: () => navigate('/websites', { replace: true }),
      onError: (error) => {
        if (error instanceof ApiError && error.errors.length) {
          const fieldErrors: Errors = {}
          for (const { name } of fields) {
            const issue = error.errors.find((item) => item.field === name)
            if (issue) fieldErrors[name] = issue.message
          }
          if (Object.keys(fieldErrors).length) {
            setErrors(fieldErrors)
            return
          }
        }
        setMessage(error.message)
      },
    })
  }

  return (
    <AuthLayout title="Create your account">
      <form noValidate onSubmit={handleSubmit} className="space-y-5" aria-busy={registration.isPending}>
        {fields.map(({ name, label, type, autoComplete, maxLength }) => {
          const error = errors[name]
          const hint = name === 'password' ? 'Use at least 15 characters.' : ''
          const props = {
            id: name, name, autoComplete, maxLength, required: true,
            readOnly: registration.isPending,
            'aria-invalid': Boolean(error),
            'aria-describedby': error || hint ? name + '-help' : undefined,
            className: 'h-11 w-full rounded-control border border-control-border bg-surface px-3 text-base aria-invalid:border-negative sm:text-sm',
            onChange: () => {
              if (error) setErrors((current) => ({ ...current, [name]: undefined }))
              if (message) setMessage('')
            },
          }

          return (
            <div key={name}>
              <label htmlFor={name} className="mb-2 block text-sm font-medium">{label}</label>
              {type === 'password'
                ? <PasswordInput {...props} label={label} />
                : <input {...props} type={type} />}
              {(error || hint) && (
                <p id={name + '-help'} role={error ? 'alert' : undefined}
                  className={'mt-1.5 text-[13px] ' + (error ? 'text-negative' : 'text-secondary')}>
                  {error || hint}
                </p>
              )}
            </div>
          )
        })}
        {message && <p role="alert" className="text-sm text-negative">{message}</p>}
        <button type="submit" disabled={registration.isPending}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-control bg-action text-sm font-medium text-action-text hover:bg-action-hover disabled:opacity-70">
          {registration.isPending && <PiSpinnerGap className="motion-safe:animate-spin" size={18} aria-hidden="true" />}
          {registration.isPending ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-secondary">
        Already have an account?{' '}
        <Link className="font-medium text-accent hover:underline" to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
