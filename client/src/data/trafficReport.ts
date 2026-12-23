import { daysAgo, sampleDate, earliest, type DateRange } from './dateRange.ts'
import { sampleDay, sampleNow, summarizeTraffic } from './sampleTraffic.ts'
import type { SampleWebsite } from './sampleWebsites'

type Point = { date: string; visitors: number; views: number; partial: boolean }
export type DailyTraffic = Point & { previous?: Point }

function totals(points: Point[]) {
  const visitors = points.reduce((sum, day) => sum + day.visitors, 0)
  const views = points.reduce((sum, day) => sum + day.views, 0)
  return { visitors, views, ratio: visitors ? views / visitors : null }
}

export function percentageChange(current: number | null, previous: number | null) {
  if (current === null || !previous) return null
  return (current - previous) / previous * 100
}

function rank(counts: Map<string, number>) {
  return Array.from(counts, ([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

function countView(counts: Map<string, number>, value: string) {
  const label = value.trim() || 'Unknown'
  counts.set(label, (counts.get(label) ?? 0) + 1)
}

export function trafficReport(site: SampleWebsite, range: DateRange, compare: boolean) {
  const first = daysAgo(range.from)
  const last = daysAgo(range.to)
  const length = first - last + 1
  const available = first + length <= daysAgo(earliest)
  const pages = new Map<string, number>()
  const sources = new Map<string, number>()
  const devices = new Map<string, number>()
  const browsers = new Map<string, number>()
  const systems = new Map<string, number>()
  const days: DailyTraffic[] = []
  const prior: Point[] = []

  for (let offset = first; offset >= last; offset--) {
    const partial = offset === 0
    const records = sampleDay(site, offset)
    const { visitors, views } = summarizeTraffic(records)
    for (const { path, source, device, browser, os } of records) {
      countView(pages, path)
      countView(devices, device)
      countView(browsers, browser)
      countView(systems, os)
      if (source !== null) sources.set(source, (sources.get(source) ?? 0) + 1)
    }
    const day: DailyTraffic = { date: sampleDate(offset), visitors, views, partial }
    if (compare && available) {
      const date = sampleDate(offset + length)
      const events = sampleDay(site, offset + length)
      // Only the aligned final day shares today's UTC cutoff.
      const cutoff = date + sampleNow.slice(10)
      const previous = summarizeTraffic(partial ? events.filter(e => e.timestamp <= cutoff) : events)
      day.previous = { date, visitors: previous.visitors, views: previous.views, partial }
      prior.push(day.previous)
    }
    days.push(day)
  }

  return {
    days, pages: rank(pages), sources: rank(sources),
    technology: { devices: rank(devices), browsers: rank(browsers), systems: rank(systems) },
    current: totals(days), previous: prior.length ? totals(prior) : null,
  }
}
