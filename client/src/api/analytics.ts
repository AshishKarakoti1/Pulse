import { request } from './request'
import type { DateRange } from '../data/dateRange'
import type { ActiveVisitorsResponse, AnalyticsResponse } from '../types/analytics'

export async function getAnalytics(
  websiteId: string,
  { from, to }: DateRange,
  compare: boolean,
  signal: AbortSignal,
) {
  const query = new URLSearchParams({ from, to, compare: String(compare) })
  const result = await request<AnalyticsResponse>(
    `/websites/${websiteId}/analytics?${query}`, { signal },
  )
  return result.report
}

export async function getActiveVisitors(websiteId: string, signal: AbortSignal) {
  const result = await request<ActiveVisitorsResponse>(
    `/websites/${websiteId}/analytics/active`, { signal },
  )
  return result.activeVisitors
}
