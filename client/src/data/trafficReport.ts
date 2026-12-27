import type { Calendar, DateRange } from './dateRange.ts'
import { sampleDay, summarizeTraffic } from './sampleTraffic.ts'
import type { SampleWebsite } from './sampleWebsites'
import type { AnalyticsReport, AnalyticsSummary, DailyTraffic, RankedRow, TrafficPoint } from '../types/analytics'

function totals(points: TrafficPoint[]): AnalyticsSummary {
  const visitors = points.reduce((sum, day) => sum + day.visitors, 0)
  const views = points.reduce((sum, day) => sum + day.views, 0)
  return { visitors, views, ratio: visitors ? views / visitors : null }
}

function rank(counts: Map<string, number>): RankedRow[] {
  return Array.from(counts, ([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

function countView(counts: Map<string, number>, value: string) {
  const label = value.trim() || 'Unknown'
  counts.set(label, (counts.get(label) ?? 0) + 1)
}

export function trafficReport(site: SampleWebsite, range: DateRange, compare: boolean, calendar: Calendar): AnalyticsReport {
  const { daysAgo, dateAtOffset: sampleDate, earliest } = calendar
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
  const prior: TrafficPoint[] = []

  for (let offset = first; offset >= last; offset--) {
    const partial = offset === 0
    const records = sampleDay(site, calendar, offset)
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
      const events = sampleDay(site, calendar, offset + length)
      // Only the aligned final day shares today's UTC cutoff.
      const cutoff = date + calendar.now.slice(10)
      const previous = summarizeTraffic(partial ? events.filter(e => e.timestamp <= cutoff) : events)
      day.previous = { date, visitors: previous.visitors, views: previous.views, partial }
      prior.push(day.previous)
    }
    days.push(day)
  }

  return {
    cutoff: calendar.cutoff,
    days, pages: rank(pages), sources: rank(sources),
    technology: { devices: rank(devices), browsers: rank(browsers), systems: rank(systems) },
    current: totals(days), previous: prior.length ? totals(prior) : null,
  }
}
