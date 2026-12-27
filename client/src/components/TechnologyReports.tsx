import { useState } from 'react'
import { Pie, PieChart, ResponsiveContainer } from 'recharts'
import type { IconType } from 'react-icons'
import { FaAndroid, FaApple, FaChrome, FaFirefoxBrowser, FaLinux, FaSafari, FaWindows } from 'react-icons/fa6'
import { PiDesktop, PiDeviceMobile, PiDeviceTablet, PiQuestion } from 'react-icons/pi'
import type { RankedRow, TechnologyReport } from '../types/analytics'

type Props = TechnologyReport & { total: number }

const icons: Record<string, IconType> = {
  Desktop: PiDesktop, Mobile: PiDeviceMobile, Tablet: PiDeviceTablet,
  Chrome: FaChrome, Safari: FaSafari, Firefox: FaFirefoxBrowser,
  Windows: FaWindows, Linux: FaLinux, Android: FaAndroid, iOS: FaApple, iPadOS: FaApple,
}
const colors: Record<string, string> = {
  Desktop: 'var(--accent)', Mobile: 'var(--chart-indigo)', Tablet: 'var(--chart-teal)',
}
const card = 'min-w-0 rounded-card border border-border bg-surface p-4 md:p-6'

function Values({ row, total }: { row: RankedRow; total: number }) {
  const Icon = icons[row.label] ?? PiQuestion
  return (
    <>
      <Icon aria-hidden="true" className="shrink-0 text-secondary" size={16} />
      <span className="min-w-0 flex-1 wrap-anywhere text-left">{row.label}</span>
      <span className="font-medium">{row.count.toLocaleString('en-US')}</span>
      <span className="w-14 text-right text-secondary">{(row.count / total * 100).toFixed(1)}%</span>
    </>
  )
}

function Bars({ title, rows, total }: { title: string; rows: RankedRow[]; total: number }) {
  return (
    <section aria-label={title} className={card}>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-xs text-secondary">Page views and share</p>
      <ol className="mt-5 space-y-4 text-sm">
        {rows.map(row => (
          <li key={row.label}>
            <div className="flex items-center gap-2"><Values row={row} total={total} /></div>
            <div aria-hidden="true" className="mt-2 h-1.5 rounded-full bg-surface-muted">
              <div className="h-full rounded-full bg-accent" style={{ width: row.count / total * 100 + '%' }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function TechnologyReports({ devices, browsers, systems, total }: Props) {
  const [active, setActive] = useState<string | null>(null)
  if (!total) return <p className="mt-6 text-secondary">No technology data for these dates.</p>

  const slices = devices.map(row => ({
    ...row, fill: colors[row.label] ?? 'var(--muted)',
    fillOpacity: active && active !== row.label ? 0.35 : 1,
  }))

  return (
    <div className="mt-6 grid gap-6 tabular-nums md:grid-cols-2 xl:grid-cols-3">
      <section aria-label="Devices" className={card + ' md:col-span-2 xl:col-span-1'}>
        <h2 className="font-semibold">Devices</h2>
        <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row sm:justify-evenly xl:flex-col">
          <div aria-hidden="true" className="relative size-[150px] shrink-0 sm:size-[164px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer={false} margin={{ top: 0, bottom: 0, left: 0, right: 0 }}>
                <Pie data={slices} dataKey="count" nameKey="label" innerRadius="74%" outerRadius="99%"
                  startAngle={90} endAngle={-270} paddingAngle={2} stroke="none" isAnimationActive={false}
                  onMouseEnter={(_, index) => setActive(devices[index].label)}
                  onMouseLeave={() => setActive(null)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-xl">{total.toLocaleString('en-US')}</strong>
              <span className="text-xs text-secondary">Page views</span>
            </div>
          </div>
          <ul className="w-full text-sm sm:max-w-sm" aria-label="Device page views and share">
            {slices.map(row => (
              <li key={row.label}>
                <button type="button" aria-pressed={active === row.label}
                  className="flex min-h-9 w-full items-center gap-2 rounded-control px-1 aria-pressed:bg-selected"
                  onMouseEnter={() => setActive(row.label)} onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(row.label)} onBlur={() => setActive(null)}
                  onClick={() => setActive(row.label)} onKeyDown={e => { if (e.key === 'Escape') setActive(null) }}>
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: row.fill }} />
                  <Values row={row} total={total} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Bars title="Browsers" rows={browsers} total={total} />
      <Bars title="Operating systems" rows={systems} total={total} />
    </div>
  )
}
