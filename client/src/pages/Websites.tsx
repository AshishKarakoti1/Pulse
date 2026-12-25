import Installation from '../components/Installation'
import { Link } from 'react-router-dom'
import { useRef, useState, type FormEvent } from 'react'
import { PiGlobe, PiPlus, PiX } from 'react-icons/pi'

import { ApiError } from '../api/request'
import { useWebsites, type Website, type WebsiteDraft } from '../hooks/useWebsites'

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-medium text-action-text hover:bg-action-hover'
const input = 'mt-2 min-h-11 w-full rounded-control border border-control-border bg-page px-3 text-base font-normal'

function Websites() {
  const dialog = useRef<HTMLDialogElement>(null)
  const firstField = useRef<HTMLInputElement>(null)
  const { list, save, remove } = useWebsites()
  const deletion = useRef<HTMLDialogElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const [target, setTarget] = useState<Website | null>(null)
  const sites = list.data ?? []
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Partial<WebsiteDraft>>({})

  const [editing, setEditing] = useState<Website | null>(null)

  function openDialog(site: Website | null = null) {
    setEditing(site)
    setErrors({})
    setMessage('')
    const form = firstField.current?.form
    if (!form) return
    form.reset()
    form.querySelector<HTMLInputElement>("#site-name")!.value = site?.name ?? ""
    form.querySelector<HTMLInputElement>("#site-domain")!.value = site?.domain ?? ""
    dialog.current?.showModal()
    firstField.current?.focus()
  }

  function saveWebsite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (save.isPending) return
    setMessage('')
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const domain = String(data.get('domain') ?? '').trim().toLowerCase()
    const issues: Partial<WebsiteDraft> = {}
    if (!name) issues.name = 'Enter a website name.'
    const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/
    if (domain.length > 253 || !domain.includes('.') || !domain.split('.').every(part => label.test(part))) {
      issues.domain = 'Enter a domain like example.com without a protocol, port or path.'
    } else if (sites.some(site => site.id !== editing?.id && site.domain === domain)) {
      issues.domain = 'This domain is already in your account.'
    }
    setErrors(issues)
    if (issues.name || issues.domain) {
      form.querySelector<HTMLInputElement>(issues.name ? '#site-name' : '#site-domain')?.focus()
      return
    }
    save.mutate({ id: editing?.id, name, domain }, {
      onSuccess: () => dialog.current?.close(),
      onError: error => {
        if (error instanceof ApiError && error.code === 'DOMAIN_EXISTS') {
          setErrors({ domain: error.message })
          return
        }
        const detail = error instanceof ApiError ? error.errors[0]?.message : undefined
        setMessage(detail || (error instanceof Error ? error.message : 'Could not save website.'))
      },
    })
  }

  if (list.isPending) return <p role="status">Loading websites…</p>
  if (list.isError) return (
    <div>
      <h1 className="text-2xl font-semibold">Websites</h1>
      <p role="alert" className="my-4 text-secondary">{list.error.message}</p>
      <button className={primary} disabled={list.isFetching} onClick={() => void list.refetch()}>
        {list.isFetching ? 'Retrying…' : 'Try again'}
      </button>
    </div>
  )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight md:text-[28px]">Websites</h1>
        <button ref={addButton} type="button" className={primary} onClick={() => openDialog()} aria-haspopup="dialog">
          <PiPlus size={18} aria-hidden="true" /> Add website
        </button>
      </div>


      <div className="mt-6 rounded-card border border-border bg-surface" aria-live="polite">
        {sites.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center md:py-20">
            <span className="rounded-card bg-selected p-3 text-accent"><PiGlobe size={28} aria-hidden="true" /></span>
            <h2 className="mt-5 text-xl font-semibold tracking-tight">Add your first website</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-secondary">
              Connect a website to start tracking visitors, page views and traffic sources.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {sites.map(site => (
              <li key={site.id} className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
                <div className="min-w-0 wrap-anywhere">
                  <h2 className="font-medium">{site.name}</h2>
                  <p className="mt-1 text-secondary">{site.domain}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <span className="rounded-badge bg-surface-muted px-2 py-1 text-secondary">{site.status}</span>
                  <Installation site={site} />
                  <button type="button" className="min-h-11 font-medium text-secondary hover:text-primary"
                    aria-haspopup="dialog" onClick={() => openDialog(site)}>
                    Edit<span className="sr-only"> {site.name}</span>
                  </button>
                  <button type="button" className="min-h-11 font-medium text-negative hover:underline"
                    aria-haspopup="dialog" onClick={() => {
                      remove.reset()
                      setTarget(site)
                      deletion.current?.showModal()
                    }}>
                    Delete<span className="sr-only"> {site.name}</span>
                  </button>
                  <Link to={`/dashboard/${site.id}`} className="inline-flex min-h-11 items-center font-medium text-accent hover:underline">
                    View dashboard<span className="sr-only"> for {site.name}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <dialog ref={deletion} aria-labelledby="delete-title" aria-describedby="delete-warning"
        onCancel={event => { if (remove.isPending) event.preventDefault() }}
        onClose={() => setTarget(null)}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-dialog border border-border bg-surface p-6 text-primary backdrop:bg-black/50">
        <h2 id="delete-title" className="wrap-anywhere text-xl font-semibold">Delete {target?.name}?</h2>
        <p id="delete-warning" className="mt-3 wrap-anywhere text-sm leading-6 text-secondary">
          This permanently removes {target?.domain} from Pulse and deletes all its analytics.
          You cannot undo this action.
        </p>
        {remove.isError && <p role="alert" className="mt-3 text-sm text-negative">
          {remove.error instanceof Error ? remove.error.message : 'Could not delete this website.'}
        </p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3 text-sm font-medium">
          <button type="button" disabled={remove.isPending} onClick={() => deletion.current?.close()}
            className="min-h-11 rounded-control border border-control-border px-4 hover:bg-surface-muted">
            Cancel
          </button>
          <button type="button" disabled={!target || remove.isPending}
            className="min-h-11 rounded-control bg-red-700 px-4 text-white hover:bg-red-800 disabled:opacity-70"
            onClick={() => {
              if (!target || remove.isPending) return
              remove.mutate(target.id, {
                onSuccess: () => {
                  deletion.current?.close()
                  addButton.current?.focus()
                },
              })
            }}>
            {remove.isPending ? 'Deleting...' : 'Delete website'}
          </button>
        </div>
      </dialog>

      <dialog ref={dialog} onCancel={event => { if (save.isPending) event.preventDefault() }} aria-labelledby="add-title" aria-describedby="add-description"
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-dialog border border-border bg-surface p-6 text-primary backdrop:bg-black/50">
        <div className="flex items-center justify-between gap-3">
          <h2 id="add-title" className="text-xl font-semibold">{editing ? 'Edit website' : 'Add website'}</h2>
          <button type="button" aria-label="Close" disabled={save.isPending} onClick={() => dialog.current?.close()}
            className="-mr-2 grid size-11 place-items-center rounded-control hover:bg-surface-muted">
            <PiX size={20} aria-hidden="true" />
          </button>
        </div>
        <p id="add-description" className="mt-1 text-sm text-secondary">{editing ? 'Changing the domain keeps your tracking ID and analytics history.' : 'Enter the name and domain of the website you want to track.'}</p>
        <form className="mt-6 space-y-5 text-sm" onSubmit={saveWebsite} noValidate>
          <div>
            <label htmlFor="site-name" className="font-medium">Website name</label>
            <input ref={firstField} disabled={save.isPending} className={input} id="site-name" name="name" placeholder="Oakly"
              required maxLength={100} aria-invalid={!!errors.name} aria-describedby="name-error" />
            <p role="alert" id="name-error" className="mt-1 text-negative">{errors.name}</p>
          </div>
          <div>
            <label htmlFor="site-domain" className="font-medium">Domain</label>
            <input disabled={save.isPending} className={input} id="site-domain" name="domain" placeholder="oakly-blue.vercel.app"
              autoCapitalize="none" spellCheck={false} required aria-invalid={!!errors.domain}
              aria-describedby="domain-help domain-error" />
            <p id="domain-help" className="mt-2 text-secondary">Leave out https:// and any page path.</p>
            <p role="alert" id="domain-error" className="mt-1 text-negative">{errors.domain}</p>
          </div>
          {message && <p role="alert" className="text-sm text-negative">{message}</p>}
          <div className="flex flex-wrap justify-end gap-3 pt-1">
            <button type="button" className="min-h-11 rounded-control border border-control-border px-4 font-medium hover:bg-surface-muted"
              disabled={save.isPending} onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="submit" disabled={save.isPending} className={primary}>{save.isPending ? 'Saving...' : editing ? 'Save changes' : 'Add website'}</button>
          </div>
        </form>
      </dialog>
    </>
  )
}

export default Websites
