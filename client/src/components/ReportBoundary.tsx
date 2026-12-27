import { Component, Suspense, useEffect, useState, type ReactNode } from 'react'
import { PiWarningCircle } from 'react-icons/pi'

type RetryProps = {
  message: string
  detail?: string
  onRetry?: () => void
  retrying?: boolean
}

export function ReportError({ message, detail, onRetry, retrying }: RetryProps) {
  return (
    <div role="alert" className="mt-6 rounded-card border border-border bg-surface p-8 text-center">
      <PiWarningCircle aria-hidden="true" size={36} className="mx-auto mb-3 text-negative" />
      <h2 className="font-semibold">{message}</h2>
      <p className="mt-2 text-sm text-secondary">{detail ?? 'Check your connection and reload the dashboard to try again.'}</p>
      <button type="button" disabled={retrying} onClick={onRetry ?? (() => window.location.reload())}
        className="mt-4 min-h-11 rounded-control bg-action px-4 text-sm font-medium text-action-text hover:bg-action-hover">
        {retrying ? 'Retrying…' : onRetry ? 'Try again' : 'Reload dashboard'}
      </button>
    </div>
  )
}

export function LoadingReports({ compare = false }: { compare?: boolean }) {
  const [stage, setStage] = useState<'loading' | 'slow' | 'timeout'>('loading')
  useEffect(() => {
    const slow = window.setTimeout(() => setStage('slow'), 10_000)
    const timeout = window.setTimeout(() => setStage('timeout'), 30_000)
    return () => {
      window.clearTimeout(slow)
      window.clearTimeout(timeout)
    }
  }, [])

  if (stage === 'timeout') return <ReportError message="Loading the reports took too long" />

  return (
    <div className="mt-6">
      <p role="status" className={stage === 'slow' ? 'mb-3 text-sm text-secondary' : 'sr-only'}>
        {stage === 'slow' ? 'Reports are taking longer than usual. Check your connection.' : 'Loading reports'}
      </p>
      <div aria-hidden="true" className="rounded-card border border-border bg-surface">
        <div className="grid grid-cols-2 gap-px rounded-t-card bg-border sm:grid-cols-3">
          {[1, 2, 3].map(item => (
            <div key={item} className="bg-surface p-4 last:col-span-2 md:p-6 sm:last:col-span-1">
              <div className="h-4 w-20 rounded bg-border" />
              <div className="mt-3 h-8 w-24 max-w-full rounded bg-border" />
              {compare && <div className="mt-2 h-4 w-16 rounded bg-border" />}
            </div>
          ))}
        </div>
        <div className="border-t border-border p-4 md:p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="h-6 w-20 rounded bg-border" />
            <div className="h-11 w-40 rounded-control bg-surface-muted" />
          </div>
          <div className="mt-3 h-4 w-3/5 rounded bg-border" />
          {compare && <div className="mt-3 h-4 w-1/2 rounded bg-border" />}
          <div className="mt-6 h-[220px] rounded-control bg-surface-muted sm:h-[320px]" />
        </div>
      </div>
      <div aria-hidden="true" className="mt-6 grid gap-6 md:grid-cols-2">
        {[1, 2].map(item => (
          <div key={item} className="rounded-card border border-border bg-surface p-6">
            <div className="mb-6 h-5 w-28 rounded bg-border" />
            {[1, 2, 3, 4].map(row => <div key={row} className="mt-4 h-10 rounded bg-surface-muted" />)}
          </div>
        ))}
      </div>
    </div>
  )
}

// Suspense handles pending imports. A rejected import needs an error boundary.
export default class ReportBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return <ReportError message="Could not display the reports" />
    return <Suspense fallback={<LoadingReports />}>{this.props.children}</Suspense>
  }
}
