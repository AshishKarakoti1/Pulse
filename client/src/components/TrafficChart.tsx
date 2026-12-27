import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import type { DailyTraffic } from '../types/analytics'

const labels = { visitors: 'Visitors', views: 'Page views' }
type Metric = keyof typeof labels

const shortDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', timeZone: 'UTC',
})
const fullDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})

export default function TrafficChart({ days, siteId, cutoff, preview = false }: { preview?: boolean; cutoff: string; days: DailyTraffic[]; siteId: string }) {
  const [metric, setMetric] = useState<Metric>('visitors')
  if (!days.length) return <p className="p-4">No traffic data for these dates.</p>

  function describeDate(date: string, partial: boolean) {
    return fullDate.format(new Date(date)) + (partial ? ' through ' + cutoff : '') + ' UTC'
  }

  const peak = days.reduce((best, day) => day[metric] > best[metric] ? day : best)
  const last = days[days.length - 1]

  const firstPrevious = days[0].previous
  const lastPrevious = last.previous

  return (
    <section aria-label="Daily traffic" className="border-t border-border p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{preview ? 'Daily visitors' : 'Traffic'}</h2>
        {!preview && <div role="group" aria-label="Chart metric" className="flex rounded-control border border-border p-1">
          {(['visitors', 'views'] as const).map(key => (
            <button key={key} type="button" aria-pressed={key === metric} onClick={() => setMetric(key)}
              className="min-h-9 rounded-badge px-3 text-sm font-medium text-secondary hover:text-primary aria-pressed:bg-selected aria-pressed:text-accent">
              {labels[key]}
            </button>
          ))}
        </div>}
      </div>
      <p aria-live="polite" className="mt-2 text-[13px] text-secondary">
        {days.length > 1 ? 'Peak daily ' : 'Daily '}{labels[metric].toLowerCase()}{' '}
        <strong className="font-medium text-primary">{peak[metric].toLocaleString('en-US')}</strong>
        {' on '}{describeDate(peak.date, peak.partial)}.
        {last.partial && ' The final day is partial.'}
      </p>
      {firstPrevious && lastPrevious && (
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-secondary" role="status">
          <span className="flex items-center gap-2"><span className="w-6 border-t-2 border-accent" />Selected period</span>
          <span className="flex items-center gap-2">
            <span className="w-6 shrink-0 border-t-2 border-dashed border-comparison" />
            Previous {days.length > 1 && shortDate.format(new Date(firstPrevious.date)) + ' – '}
            {describeDate(lastPrevious.date, lastPrevious.partial)}
          </span>
        </div>
      )}
      <div className="mt-4 h-[220px] min-w-0 [--area-opacity:0.08] [[data-theme=dark]_&]:[--area-opacity:0.10] sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart key={siteId + metric + days[0].date + last.date + (firstPrevious?.date ?? '')}
            data={days} accessibilityLayer={!preview} aria-label={labels[metric] + ' by UTC day'}
            margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="date" tickFormatter={date => shortDate.format(new Date(date))}
              axisLine={false} tickLine={false} tickMargin={10} minTickGap={24}
              tick={{ fill: 'var(--secondary)', fontSize: 12 }} />
            <YAxis width={45} axisLine={false} tickLine={false} allowDecimals={false}
              tickFormatter={n => n.toLocaleString('en-US')}
              tick={{ fill: 'var(--secondary)', fontSize: 12 }} />
            {!preview && <Tooltip isAnimationActive={false} cursor={{ stroke: 'var(--secondary)', strokeDasharray: '3 4' }}
              content={({ active, payload }) => {
                const day: DailyTraffic | undefined = payload?.[0]?.payload
                if (!active || !day) return null
                return (
                  <div role="status" className="max-w-44 rounded-control border border-border bg-surface p-3 text-xs shadow-lg">
                    <p className="text-secondary">{describeDate(day.date, day.partial)}</p>
                    <p className="mt-1 text-sm">{labels[metric]} <strong>{day[metric].toLocaleString('en-US')}</strong></p>
                    {day.previous && (
                      <div className="mt-2 border-t border-border pt-2">
                        <p className="text-secondary">{describeDate(day.previous.date, day.previous.partial)}</p>
                        <p className="mt-1 text-sm">Previous <strong>{day.previous[metric].toLocaleString('en-US')}</strong></p>
                      </div>
                    )}
                  </div>
                )
              }} />}
            <Area type="monotone" dataKey={metric} name={labels[metric]} stroke="var(--accent)" strokeWidth={2}
              fill="var(--accent)" fillOpacity="var(--area-opacity)" isAnimationActive={false}
              dot={days.length === 1 ? { r: 4, fill: 'var(--accent)' } : false}
              activeDot={{ r: 4, fill: 'var(--accent)', stroke: 'var(--surface)' }} />
            {firstPrevious && (
              <Area type="monotone" dataKey={'previous.' + metric} name="Previous" stroke="var(--comparison)"
                strokeWidth={2} strokeDasharray="6 4" fill="none" isAnimationActive={false}
                dot={days.length === 1 ? { r: 5, fill: 'none' } : false}
                activeDot={{ r: 4, fill: 'var(--comparison)', stroke: 'var(--surface)' }} />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {!preview && <details className="mt-3 text-sm">
        <summary className="w-fit cursor-pointer py-2 font-medium text-accent">View daily data</summary>
        <div className="max-h-72 overflow-auto" tabIndex={0} role="region" aria-label="Daily traffic values">
          <table className="w-full text-right text-xs sm:text-sm">
            <caption className="sr-only">Daily visitors and page views in UTC</caption>
            <thead className="sticky top-0 bg-surface-muted">
              <tr><th scope="col" className="p-2 text-left">Date (UTC)</th><th scope="col" className="p-2">Visitors</th><th scope="col" className="p-2">Page views</th></tr>
            </thead>
            <tbody>
              {days.map(day => (
                <tr key={day.date} className="border-t border-border">
                  <th scope="row" className="p-2 text-left font-normal">
                    {describeDate(day.date, day.partial)}
                    {day.previous && <div className="text-secondary">Previous {describeDate(day.previous.date, day.previous.partial)}</div>}
                  </th>
                  <td className="p-2">
                    {day.visitors.toLocaleString('en-US')}
                    {day.previous && <div className="text-secondary">vs {day.previous.visitors.toLocaleString('en-US')}</div>}
                  </td>
                  <td className="p-2">
                    {day.views.toLocaleString('en-US')}
                    {day.previous && <div className="text-secondary">vs {day.previous.views.toLocaleString('en-US')}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>}
    </section>
  )
}
