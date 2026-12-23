import type { SampleWebsite } from './sampleWebsites'

export type PageView = {
  websiteId: SampleWebsite['id']
  timestamp: string
  visitorId: string
  path: string
  source: string | null // null means internal navigation
  device: string
  browser: string
  os: string
}

export const sampleNow = '2026-12-22T18:00:00.000Z'
const dayMs = 86_400_000
// Ten entry slots give each site a repeatable referral mix.
const sources = ['google.com', 'google.com', 'google.com', 'google.com',
  'Direct / unknown', 'Direct / unknown', 'Direct / unknown', 'github.com', 'github.com', 'linkedin.com']
const profiles = [
  { device: 'Desktop', browser: 'Chrome', os: 'Windows' },
  { device: 'Mobile', browser: 'Safari', os: 'iOS' },
  { device: 'Mobile', browser: 'Chrome', os: 'Android' },
  { device: 'Desktop', browser: 'Firefox', os: 'Linux' },
  { device: 'Tablet', browser: 'Safari', os: 'iPadOS' },
  { device: 'Unknown', browser: 'Unknown', os: 'Unknown' },
]

// Generate only the requested UTC day. Day zero ends at the fixed sample clock.
export function sampleDay(site: SampleWebsite, daysAgo = 0): PageView[] {
  if (!Number.isInteger(daysAgo) || daysAgo < 0 || daysAgo >= 180) {
    throw new RangeError('Sample history covers days 0 through 179.')
  }

  const date = new Date(Date.parse(sampleNow) - daysAgo * dayMs).toISOString().slice(0, 10)
  // A measured quiet day is different from missing history.
  if (site.id === 'portfolio' && date === '2026-08-24') return []

  const start = Date.parse(date + 'T00:00:00Z')
  const end = daysAgo === 0 ? Date.parse(date + 'T' + site.lastEvent + ':00Z') : start + dayMs - 1000
  const oakly = site.id === 'oakly'
  const paths = oakly ? ['/', '/shop', '/about'] : ['/', '/projects', '/contact']
  // Vary completed days deterministically so refreshing the demo never changes totals.
  const scale = daysAgo === 0 ? 1 : 1 + ((daysAgo * 17) % 23) / 40
  const visitors = Math.round((oakly ? 480 : 120) * scale)
  const events: PageView[] = []
  const limits = oakly ? [28, 54, 88, 93, 99, 100] : [45, 61, 80, 95, 99, 100]

  for (let i = 0; i < visitors; i++) {
    const entry = Math.round(i * (end - start - 30000) / (visitors - 1))
    const seed = i + daysAgo
    // Repeatable sample weights. The portfolio attracts more desktop traffic.
    const profileSlot = (i * 37 + daysAgo * 13) % 100
    const index = limits.findIndex(limit => profileSlot < limit)
    const profile = profiles[index]
    const views = oakly ? 2 + (seed % 2) : 2
    for (let step = 0; step < views; step++) {
      const slot = (events.length * 7) % (oakly ? 15 : 20)
      const path = slot < (oakly ? 8 : 11) ? paths[0] : slot < (oakly ? 13 : 17) ? paths[1] : paths[2]
      events.push({
        websiteId: site.id,
        visitorId: site.id + '-' + date + '-' + i,
        timestamp: new Date(start + entry + step * 30000 / (views - 1)).toISOString(),
        path,
        source: step === 0 ? sources[(seed * 3) % sources.length] : null,
        ...profile,
      })
    }
  }
  return events
}

export function summarizeTraffic(events: PageView[]) {
  const visitors = new Set<string>()
  for (const event of events) {
    visitors.add(event.timestamp.slice(0, 10) + ':' + event.visitorId)
  }
  return { visitors: visitors.size, views: events.length }
}

// Count distinct IDs in (now - 5 minutes, now] for one website.
export function activeVisitors(events: PageView[], websiteId: string, now: number) {
  const active = new Set<string>()
  const start = now - 5 * 60_000
  for (const event of events) {
    if (event.websiteId !== websiteId) continue
    const time = Date.parse(event.timestamp)
    if (time > start && time <= now) active.add(event.visitorId)
  }
  return active.size
}
