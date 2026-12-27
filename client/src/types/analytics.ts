export type AnalyticsSummary = {
  visitors: number // Sum of daily visitor estimates
  views: number
  ratio: number | null // No ratio when visitors is zero
}

export type TrafficPoint = {
  date: string // UTC calendar date, YYYY-MM-DD
  visitors: number
  views: number
  partial: boolean
}

export type DailyTraffic = TrafficPoint & {
  previous?: TrafficPoint
}

export type RankedRow = {
  label: string
  count: number
}

export type TechnologyReport = {
  devices: RankedRow[]
  browsers: RankedRow[]
  systems: RankedRow[]
}

export type AnalyticsReport = {
  cutoff: string // UTC time (HH:mm) for the partial day
  current: AnalyticsSummary
  previous: AnalyticsSummary | null
  days: DailyTraffic[]
  pages: RankedRow[]
  sources: RankedRow[]
  technology: TechnologyReport
}

export type AnalyticsResponse = {
  success: true
  report: AnalyticsReport
}

export type ActiveVisitorsResponse = {
  success: true
  activeVisitors: number
}
