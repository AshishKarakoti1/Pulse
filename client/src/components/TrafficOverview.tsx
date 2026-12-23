import type { SampleWebsite } from '../data/sampleWebsites'

function TrafficOverview({ site }: { site: SampleWebsite }) {
  const views = site.pages.reduce((sum, page) => sum + page.views, 0)
  const metrics = [
    { label: 'Visitors', value: site.visitors },
    { label: 'Page views', value: views.toLocaleString('en-US') },
    { label: 'Views per visitor', value: site.visitors ? (views / site.visitors).toFixed(2) : '—' },
  ]

  return (
    <section aria-label="Traffic overview" className="mt-6 rounded-card border border-border bg-surface tabular-nums">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-t-card bg-border sm:grid-cols-3">
        {metrics.map(({ label, value }) => (
          <div key={label} className="bg-surface p-4 last:col-span-2 md:p-6 sm:last:col-span-1">
            <dt className="text-[13px] font-medium text-secondary md:text-sm">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight md:text-[32px]">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-border p-4 md:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Top pages</h2>
          <span className="text-[13px] text-secondary">Page views</span>
        </div>
        <ol className="mt-4 space-y-2 text-sm">
          {site.pages.map(({ path, views: count }) => (
            <li key={path} className="relative flex items-center justify-between gap-4 px-3 py-3">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 rounded-badge bg-selected"
                style={{ width: views ? `${(count / views) * 100}%` : '0%' }}
              />
              <span className="relative wrap-anywhere">{path}</span>
              <span className="relative font-medium">{count}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default TrafficOverview
