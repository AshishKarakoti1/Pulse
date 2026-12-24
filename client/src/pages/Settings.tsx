import { useState, type FormEvent } from 'react'
import { PiSpinnerGap } from 'react-icons/pi'
import type { User } from '../api/auth'
import PasswordInput from '../components/PasswordInput'
import { useSession, useLogout } from '../hooks/useAuth'
import { useSettings } from '../hooks/useSettings'

const section = 'grid gap-5 p-4 md:grid-cols-[2fr_3fr] md:gap-10 md:p-6'
const field = 'h-11 w-full rounded-control border border-control-border bg-page px-3 text-base aria-invalid:border-negative md:text-sm'
const labelStyle = 'mb-2 block text-sm font-medium'
const action = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-medium text-action-text hover:bg-action-hover disabled:opacity-60'
const hint = 'mt-1 text-sm text-secondary'
const passwords = [
  ['currentPassword', 'Current password'],
  ['newPassword', 'New password'],
  ['confirmPassword', 'Confirm new password'],
] as const

function Spinner() {
  return <PiSpinnerGap aria-hidden="true" className="motion-safe:animate-spin" size={18} />
}

function AccountSettings({ user }: { user: User }) {
  const { profile, password } = useSettings()
  const logout = useLogout()
  const [draft, setDraft] = useState<string | null>(null)
  const [issue, setIssue] = useState({ field: '', message: '' })
  const [changed, setChanged] = useState(false)
  const [revision, setRevision] = useState(0)
  const busy = profile.isPending || password.isPending || logout.isPending
  const name = draft ?? user.name

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !name.trim() || name.trim() === user.name) return
    profile.mutate(name.trim(), { onSuccess: () => setDraft(null) })
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const currentPassword = String(data.get('currentPassword') ?? '')
    const newPassword = String(data.get('newPassword') ?? '')
    const confirmPassword = String(data.get('confirmPassword') ?? '')

    function reject(field: string, message: string) {
      setIssue({ field, message })
      form.querySelector<HTMLInputElement>('#' + field)?.focus()
    }

    if (!currentPassword) return reject('currentPassword', 'Enter your current password.')
    if (newPassword.length < 15) return reject('newPassword', 'Use at least 15 characters.')
    if (newPassword === currentPassword) return reject('newPassword', 'Choose a different password.')
    if (confirmPassword !== newPassword) return reject('confirmPassword', 'Passwords do not match.')

    password.mutate({ currentPassword, newPassword, confirmPassword }, {
      onSuccess: () => {
        setRevision((value) => value + 1)
        setChanged(true)
      },
      onError: (error) => setIssue({ field: '', message: error.message }),
      onSettled: () => password.reset(),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight md:text-[28px]">Settings</h1>
      <div className="mt-6 divide-y divide-border rounded-card border border-border bg-surface">
        <section className={section}>
          <div>
            <h2 className="font-semibold">Profile</h2>
            <p className={hint}>Manage your display name and view your sign-in email.</p>
          </div>
          <form onSubmit={saveProfile} className="min-w-0 max-w-lg space-y-5">
            <div>
              <label className={labelStyle} htmlFor="name">Display name</label>
              <input className={field} id="name" autoComplete="name" value={name} maxLength={50}
                readOnly={busy} aria-invalid={!name.trim()} onChange={(event) => {
                  setDraft(event.target.value)
                  profile.reset()
                }} />
              {!name.trim() && <p role="alert" className="mt-1 text-sm text-negative">Enter your name.</p>}
            </div>
            <div>
              <label className={labelStyle} htmlFor="email">Email address (read-only)</label>
              <input id="email" type="email" className={field + ' text-secondary'} value={user.email} readOnly />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <button className={action} disabled={busy || !name.trim() || name.trim() === user.name}>
                {profile.isPending && <Spinner />} Save changes
              </button>
              {profile.isSuccess && <span role="status" className="text-positive">Name saved.</span>}
              {profile.error && <span role="alert" className="text-negative">{profile.error.message}</span>}
            </div>
          </form>
        </section>

        <section className={section}>
          <div>
            <h2 className="font-semibold">Security</h2>
            <p className={hint}>Changing your password signs you out on other devices.</p>
          </div>
          <form className="min-w-0 max-w-lg space-y-5" onSubmit={savePassword} noValidate
            onChange={() => {
              setIssue({ field: '', message: '' })
              setChanged(false)
            }}>
            <input type="hidden" autoComplete="username" value={user.email} />
            {passwords.map(([id, label]) => (
              <div key={id + revision}>
                <label className={labelStyle} htmlFor={id}>{label}</label>
                <PasswordInput id={id} name={id} label={label} required maxLength={128}
                  className={field} readOnly={busy} aria-invalid={issue.field === id}
                  autoComplete={id === 'currentPassword' ? 'current-password' : 'new-password'}
                  aria-describedby={issue.field === id ? 'password-error' : id === 'newPassword' ? 'password-hint' : undefined} />
                {id === 'newPassword' && issue.field !== id && (
                  <p id="password-hint" className="mt-1.5 text-[13px] text-secondary">Use at least 15 characters.</p>
                )}
                {issue.field === id && (
                  <p role="alert" id="password-error" className="mt-1 text-sm text-negative">{issue.message}</p>
                )}
              </div>
            ))}
            {!issue.field && issue.message && <p role="alert" className="text-sm text-negative">{issue.message}</p>}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <button className={action} disabled={busy}>
                {password.isPending && <Spinner />} Update password
              </button>
              {changed && <span role="status" className="text-positive">Password updated.</span>}
            </div>
          </form>
        </section>

        <section className={section}>
          <div>
            <h2 className="font-semibold">Account</h2>
            <p className={hint}>End your session in this browser.</p>
          </div>
          <div>
            <button type="button" disabled={busy} onClick={() => logout.mutate()}
              className="inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border px-4 text-sm font-medium hover:bg-surface-muted disabled:opacity-60">
              {logout.isPending && <Spinner />} Sign out
            </button>
            {logout.error && <p role="alert" className="mt-2 text-sm text-negative">{logout.error.message}</p>}
          </div>
        </section>
      </div>
    </>
  )
}

export default function Settings() {
  const { data: user } = useSession('settings')
  return user ? <AccountSettings key={user.id} user={user} /> : null
}
