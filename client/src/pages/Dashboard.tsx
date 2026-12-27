import Installation from '../components/Installation'
import ActiveVisitors from '../components/ActiveVisitors'
import ReportBoundary, { LoadingReports, ReportError } from '../components/ReportBoundary'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import DateFilter from '../components/DateFilter'
import { createCalendar, type Calendar, type DateRange } from '../data/dateRange'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import WebsiteSwitcher from '../components/WebsiteSwitcher'
import TrafficOverview from '../components/TrafficOverview'
import { activeVisitors, sampleDay } from '../data/sampleTraffic'
import { trafficReport } from '../data/trafficReport'
import { sampleWebsites, type SampleWebsite } from '../data/sampleWebsites'

import { useActiveVisitors, useAnalytics } from '../hooks/useAnalytics'
import { useWebsites, type Website } from '../hooks/useWebsites'

function Dashboard({ demo = false }: { demo?: boolean }) {
  return demo ? <DemoDashboard /> : <AccountDashboard />
}

function AccountDashboard() {
  const { websiteId } = useParams()
  const navigate = useNavigate()
  const { list, userId } = useWebsites()
  const key = userId && `pulse:lastWebsite:${userId}`
  const sites = list.data ?? []
  const selected = sites.find(site => site.id === websiteId)
  const loading = list.isPending || (list.isFetching && !list.isFetchedAfterMount)

  useEffect(() => {
    if (!key || loading || list.isError || !selected) return
    try {
      localStorage.setItem(key, selected.id)
    } catch {
      // The URL still works when browser storage is disabled.
    }
  }, [key, loading, list.isError, selected])

  if (loading) return (
    <>
      <div aria-hidden="true" className="flex flex-wrap items-center justify-between gap-3">
        <div className="h-14 w-full rounded-control bg-surface-muted sm:w-72" />
        <div className="h-11 w-56 rounded-control bg-surface-muted" />
      </div>
      <LoadingReports />
    </>
  )
  if (list.isError) return (
    <ReportError message="Could not load websites" detail={list.error.message}
      retrying={list.isFetching} onRetry={() => void list.refetch()} />
  )
  if (!sites.length) return <Navigate to="/websites" replace />
  if (!selected) {
    let remembered: string | null = null
    try {
      if (key) remembered = localStorage.getItem(key)
    } catch {
      // Fall back to the first accessible website.
    }
    const fallback = sites.find(site => site.id === remembered) ?? sites[0]
    return <Navigate to={`/dashboard/${fallback.id}`} replace />
  }

  return <PrivateDashboard sites={sites} selected={selected}
    onSelect={id => navigate(`/dashboard/${id}`)} />
}

function useDashboardFilters() {
  const dateButton = useRef<HTMLButtonElement>(null)
  const [compare, setCompare] = useState(false)
  const [calendar, setCalendar] = useState(() => createCalendar())
  const [selection, setRange] = useState(calendar.defaultRange)
  // Presets follow UTC midnight. Custom dates stay fixed while still available.
  const range = calendar.presets.find(option => option.label === selection.label)
    ?? (selection.from >= calendar.earliest ? selection : calendar.defaultRange)

  useEffect(() => {
    let timer: number | undefined
    function refresh() {
      setCalendar(createCalendar())
    }
    function syncVisibility() {
      window.clearInterval(timer)
      if (document.visibilityState === 'visible') {
        refresh()
        timer = window.setInterval(refresh, 30_000)
      }
    }
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  function changeDates() {
    dateButton.current?.focus()
    dateButton.current?.click()
  }

  return { calendar, range, setRange, dateButton, compare, setCompare, changeDates }
}

type ToolbarProps = {
  filters: ReturnType<typeof useDashboardFilters>
  sites: Website[] | SampleWebsite[]
  selected: Website | SampleWebsite
  onSelect: (id: string) => void
  children: ReactNode
  sample?: boolean
}

function DashboardToolbar({ filters, sites, selected, onSelect, children, sample }: ToolbarProps) {
  const { calendar, range, setRange, dateButton, compare, setCompare } = filters
  return (
    <>
      <h1 className="sr-only">Dashboard for {selected.name}</h1>
      <div className="flex flex-col items-start gap-3 xl:flex-row xl:items-center">
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-5">
          <WebsiteSwitcher
            websites={sites}
            selected={selected}
            onSelect={onSelect}
          />
          {children}
        </div>
        <div className="grid w-full grid-cols-[auto_auto_1fr] items-center gap-x-1.5 gap-y-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3 xl:ml-auto">
          {sample && <span className="col-start-1 row-start-1 whitespace-nowrap rounded-badge bg-selected px-1.5 py-1 text-[11px] font-medium sm:px-2 sm:text-xs">
            <span className="max-[370px]:sr-only">Demo &middot; </span>Sample data
          </span>}
          <button type="button" aria-pressed={compare} onClick={() => setCompare(value => !value)}
            className="col-start-2 row-start-1 min-h-11 whitespace-nowrap rounded-control border border-control-border px-2 text-xs font-medium sm:px-3 sm:text-sm hover:bg-surface-muted aria-pressed:border-accent aria-pressed:bg-selected aria-pressed:text-accent">
            {compare && <span className="hidden sm:inline" aria-hidden="true">✓ </span>}Compare
          </button>
          <DateFilter calendar={calendar} triggerRef={dateButton} range={range} onChange={setRange} />
        </div>
      </div>
    </>
  )
}

type PrivateProps = { sites: Website[]; selected: Website; onSelect: (id: string) => void }

function PrivateDashboard({ sites, selected, onSelect }: PrivateProps) {
  const filters = useDashboardFilters()
  const { range, compare, calendar, changeDates } = filters
  const activity = useActiveVisitors(selected.id)
  const report = useAnalytics(selected.id, range, compare)
  const cutoff = report.data?.cutoff ?? calendar.cutoff

  return (
    <>
      <DashboardToolbar sites={sites} selected={selected} onSelect={onSelect}
        filters={{ ...filters, calendar: { ...calendar, cutoff } }}>
        {activity.isError ? (
          <div className="flex items-center gap-2 text-sm">
            <span role="status" className="text-secondary">Activity unavailable</span>
            <button type="button" className="min-h-11 font-medium text-accent hover:underline"
              disabled={activity.isFetching} onClick={() => void activity.refetch()}>
              {activity.isFetching ? 'Retrying…' : 'Retry'}
            </button>
          </div>
        ) : activity.isPending ? (
          <div role="status" className="shrink-0">
            <span className="sr-only">Loading activity</span>
            <div className="h-4 w-32 rounded bg-border" />
            <div className="mt-2 h-3 w-16 rounded bg-surface-muted" />
          </div>
        ) : <ActiveVisitors count={activity.data} />}
      </DashboardToolbar>
      <ReportBoundary key={selected.id}>
        {report.isError ? (
          <ReportError message="Could not load analytics" detail={report.error.message}
            retrying={report.isFetching} onRetry={() => void report.refetch()} />
        ) : report.isPending ? (
          <LoadingReports key={range.from + range.to + compare} compare={compare} />
        ) : (
          <TrafficOverview site={selected}
            installation={selected.status === 'Waiting' && !activity.data
              ? <Installation key={selected.id} site={selected} /> : undefined} report={report.data} compare={compare}
            onChangeDates={changeDates} />
        )}
      </ReportBoundary>
    </>
  )
}

function DemoDashboard() {
  const filters = useDashboardFilters()
  const { calendar, range, compare, changeDates } = filters
  const [params, setParams] = useSearchParams()
  const siteId = params.get('site') ?? 'oakly'
  const selected = sampleWebsites.find(site => site.id === siteId)

  function switchWebsite(id: string) {
    const next = new URLSearchParams(params)
    next.set('site', id)
    setParams(next)
  }

  if (!selected) {
    return (
      <>
        <h1 className="text-2xl font-semibold">Sample website unavailable</h1>
        <Link to="/demo" className="mt-3 inline-block text-sm text-accent underline">
          Return to Oakly
        </Link>
      </>
    )
  }

  return (
    <>
      <DashboardToolbar filters={filters} sites={sampleWebsites} selected={selected}
        onSelect={switchWebsite} sample>
        <DemoActivity calendar={calendar} site={selected} />
      </DashboardToolbar>
      <ReportBoundary key={selected.id}>
        <DemoReport calendar={calendar} site={selected} range={range} compare={compare}
          onChangeDates={changeDates} />
      </ReportBoundary>
    </>
  )
}

type DemoProps = { site: SampleWebsite; calendar: Calendar }

function DemoActivity({ site, calendar }: DemoProps) {
  const count = useMemo(() => {
    const now = Date.parse(calendar.now)
    const events = sampleDay(site, calendar)
    if (now - Date.parse(calendar.today) < 300_000) {
      events.push(...sampleDay(site, calendar, 1))
    }
    return activeVisitors(events, site.id, now)
  }, [site, calendar])

  return <ActiveVisitors count={count} sample />
}

type DemoReportProps = DemoProps & {
  range: DateRange
  compare: boolean
  onChangeDates: () => void
}

function DemoReport({ site, calendar, range, compare, onChangeDates }: DemoReportProps) {
  const report = useMemo(
    () => trafficReport(site, range, compare, calendar),
    [site, range, compare, calendar],
  )

  return (
    <TrafficOverview report={report} site={site}
      compare={compare} onChangeDates={onChangeDates} />
  )
}

export default Dashboard
