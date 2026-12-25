import { useRef, useState } from 'react'
import type { Website } from '../hooks/useWebsites'

export default function Installation({ site }: { site: Website }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const code = useRef<HTMLTextAreaElement>(null)
  const [feedback, setFeedback] = useState('')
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
          Preview only. The tracker is not available yet. Wait until Pulse is deployed before installing it.
        </p>
        <textarea ref={code} readOnly aria-label="Tracking snippet" rows={4} value={snippet}
          className="w-full resize-y rounded-control border border-control-border bg-page p-3 font-mono text-sm break-all" />
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-6 text-secondary wrap-anywhere">
          <li>After deployment, copy the snippet from the live Pulse dashboard.</li>
          <li>Paste it once before <code>&lt;/head&gt;</code> in the shared HTML for {site.domain}. In Vite, use <code>index.html</code>.</li>
          <li>Publish the change, visit the site and refresh Pulse to check for an accepted page view.</li>
        </ol>
        <p role="status" className="mt-3 text-secondary">{feedback}</p>
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 rounded-control border border-control-border px-4">Close</button>
          <button type="button" onClick={copySnippet} className="min-h-11 rounded-control bg-action px-4 font-medium text-action-text hover:bg-action-hover">Copy snippet</button>
        </div>
      </dialog>
    </>
  )
}
