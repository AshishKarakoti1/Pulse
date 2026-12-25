import { useRef, useState } from 'react'
import type { Website } from '../hooks/useWebsites'

export default function Installation({ site }: { site: Website }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const code = useRef<HTMLTextAreaElement>(null)
  const [feedback, setFeedback] = useState('')
  const local = window.location.hostname === 'localhost'
  const localSite = site.domain.endsWith('.localhost')
  const snippet = `<script defer src="${window.location.origin}/tracker.js" data-site-id="${site.trackingId}"></script>`

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet)
      setFeedback('Snippet copied.')
    } catch {
      code.current?.focus()
      code.current?.select()
      setFeedback('Copy the selected text with Ctrl+C or your device’s Copy command.')
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" className="min-h-11 text-sm font-medium text-accent hover:underline"
        onClick={() => {
          setFeedback('')
          dialog.current?.showModal()
        }}>
        Installation<span className="sr-only"> for {site.name}</span>
      </button>
      <dialog ref={dialog} aria-labelledby={`setup-${site.id}`}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-dialog border border-border bg-surface p-6 text-left text-sm text-primary backdrop:bg-black/50">
        <h2 id={`setup-${site.id}`} className="wrap-anywhere text-xl font-semibold">Install Pulse on {site.name}</h2>
        <p className="mt-2 wrap-anywhere text-secondary">{site.domain} &middot; {site.status}</p>
        <p className="my-4 rounded-control bg-surface-muted p-3 leading-6">
          {local
            ? 'Local testing only. Keep Pulse running on localhost with the API on port 5000. Never publish this localhost snippet.'
            : 'Use this snippet on the registered HTTPS site. Check that Pulse serves the tracker and routes /api/track to the API.'}
        </p>
        <textarea ref={code} readOnly aria-label="Tracking snippet" rows={4} value={snippet}
          className="w-full resize-y rounded-control border border-control-border bg-page p-3 font-mono text-sm break-all" />
        {local && !localSite ? (
          <p className="mt-4 leading-6 text-secondary">
            For local testing, register a separate site such as shop.localhost.
            For {site.domain}, copy the snippet from the live Pulse dashboard after deployment.
          </p>
        ) : (
          <ol className="mt-4 list-decimal space-y-2 pl-5 leading-6 text-secondary wrap-anywhere">
            <li>Copy the snippet and paste it once before <code>&lt;/head&gt;</code> in the shared HTML for {site.domain}. In Vite, use <code>index.html</code>.</li>
            <li>{local ? 'Start your local site' : 'Publish the change'} and open {local ? 'http' : 'https'}://{site.domain}{local ? ' on its development port' : ''}.</li>
            <li>Refresh Pulse after the visit. An accepted page view sets the status to Active for 24 hours.</li>
          </ol>
        )}
        <p role="status" className="mt-3 text-secondary">{feedback}</p>
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 rounded-control border border-control-border px-4">Close</button>
          <button type="button" onClick={copySnippet} className="min-h-11 rounded-control bg-action px-4 font-medium text-action-text hover:bg-action-hover">Copy snippet</button>
        </div>
      </dialog>
    </>
  )
}
