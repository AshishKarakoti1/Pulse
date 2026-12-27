import RankedReport from './RankedReport'
import { PiChartLine, PiInfo } from 'react-icons/pi'
import { lazy, type ReactNode } from 'react'
import type { AnalyticsReport } from '../types/analytics'

const TechnologyReports = lazy(() => import('./TechnologyReports'))
const TrafficChart = lazy(() => import('./TrafficChart'))

type Props = {
  installation?: ReactNode
  report: AnalyticsReport
  site: { id: string; name: string }
  compare: boolean
} & (
  | { preview: true; onChangeDates?: never }
  | { preview?: false; onChangeDates: () => void }
)

const explanations = {
  visitors: 'Each browser ID counts once per UTC day. A browser visiting on Monday and Tuesday counts twice. This is an estimate, not a count of individual people.',
  views: 'Every recorded page load counts, including repeat views and refreshes.',
  ratio: 'Page views divided by the sum of daily visitors. Six views and three daily visitor counts give 2.00. A dash means there were no visitors.',
}

function format(value: number | null, ratio: boolean) {
  if (value === null) return '—'
  return ratio ? value.toFixed(2) : value.toLocaleString('en-US')
}

function percentageChange(current: number | null, previous: number | null) {
  if (current === null || !previous) return null
  return (current - previous) / previous * 100
}

function Change({ value, baseline, ratio }: {
  value: number | null; baseline: number | null; ratio: boolean
}) {
  const change = percentageChange(value, baseline)
  const color = !change ? 'text-secondary' : change > 0 ? 'text-positive' : 'text-negative'
  return (
    <dd className="mt-1 flex flex-wrap gap-x-2 text-xs text-secondary sm:text-sm">
      {change !== null && (
        <span className={'font-medium ' + color}>
          {change > 0 ? '↑ +' : change < 0 ? '↓ −' : ''}
          {Math.abs(change) > 0 && Math.abs(change) < 0.05 ? '<0.1' : Math.abs(change).toFixed(1)}%
        </span>
      )}
      <span>vs {format(baseline, ratio)}</span>
    </dd>
  )
}

function TrafficOverview({ preview = false, installation, report, site, compare, onChangeDates }: Props) {
  const { current, previous, pages, sources, technology, days } = report
  const empty = current.views === 0
  const metrics = [
    { label: 'Visitors', key: 'visitors' },
    { label: 'Page views', key: 'views' },
    { label: 'Views per visitor', key: 'ratio' },
  ] as const

  return (
    <>
      <section aria-label="Traffic overview" className="mt-6 rounded-card border border-border bg-surface tabular-nums">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-t-card bg-border sm:grid-cols-3">
          {metrics.map(({ label, key }) => (
            <div key={label} className="bg-surface p-4 last:col-span-2 md:p-6 sm:last:col-span-1">
              <dt className="flex items-center gap-1 text-[13px] font-medium text-secondary md:text-sm">
                {label}
                {!preview && <>
                <button type="button" aria-label={'About ' + label.toLowerCase()} popoverTarget={'help-' + key}
                  className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-selected hover:text-accent"
                  onClick={event => {
                    const button = event.currentTarget.getBoundingClientRect()
                    const panel = document.getElementById('help-' + key)
                    if (!panel) return
                    panel.style.left = Math.max(12, Math.min(button.left - 20, window.innerWidth - 300)) + 'px'
                    panel.style.top = Math.max(12, Math.min(button.bottom + 6, window.innerHeight - 200)) + 'px'
                  }}>
                  <PiInfo size={16} aria-hidden="true" />
                </button>
                <span id={'help-' + key} popover="auto"
                  className="fixed inset-auto m-0 max-h-[75dvh] w-72 max-w-[calc(100vw-24px)] overflow-auto rounded-control border border-border bg-surface p-4 text-sm font-normal text-primary shadow-lg">
                  {explanations[key]}
                </span>
                </>}
              </dt>
              <dd className="mt-1 text-2xl font-semibold tracking-tight md:text-[32px]">{format(current[key], key === 'ratio')}</dd>
              {previous && <Change value={current[key]} baseline={previous[key]} ratio={key === 'ratio'} />}
            </div>
          ))}
        </dl>
        {compare && !previous && (
          <p role="status" className="border-t border-border p-4 text-sm text-secondary">
            The previous period falls outside the 180-day history. Choose a shorter or more recent range to compare.
          </p>
        )}
        {empty && preview ? <p className="p-4">No sample traffic available.</p> : empty ? (
          <div className="border-t border-border px-4 py-12 text-center">
            <PiChartLine aria-hidden="true" size={36} className="mx-auto mb-3 text-secondary" />
            {installation ? (
              <>
                <h2 role="status" className="font-semibold">Waiting for the first page view</h2>
                <p className="mt-2 text-sm text-secondary">
                  Install the tracking script on {site.name}, then visit a page to start collecting traffic.
                </p>
                <div className="mt-2">{installation}</div>
              </>
            ) : (
              <>
                <h2 role="status" className="font-semibold">No traffic in this date range</h2>
                <p className="mt-2 text-sm text-secondary">{site.name} recorded no page views for the selected dates.</p>
                <button type="button" className="mt-4 min-h-11 rounded-control border border-control-border px-4 text-sm font-medium hover:bg-surface-muted"
                  onClick={onChangeDates}>Change date range</button>
              </>
            )}
          </div>
        ) : <TrafficChart preview={preview} cutoff={report.cutoff} days={days} siteId={site.id} />}
      </section>
      {!preview && !empty && (
        <>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <RankedReport title="Top pages" unit="Page views" rows={pages} />
            <RankedReport title="Traffic sources" unit="Arrivals" rows={sources} />
          </div>
          <TechnologyReports key={site.id + days[0]?.date + days.at(-1)?.date} {...technology} total={current.views} />
          <p className="mt-4 text-sm text-secondary">Country data is unavailable because Pulse does not collect visitor locations.</p>
        </>
      )}
    </>
  )
}

export default TrafficOverview
