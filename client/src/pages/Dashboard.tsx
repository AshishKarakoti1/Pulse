import Installation from '../components/Installation'
import ActiveVisitors from '../components/ActiveVisitors'
import ReportBoundary from '../components/ReportBoundary'
import { useEffect, useRef, useState } from 'react'
import DateFilter from '../components/DateFilter'
import { defaultRange } from '../data/dateRange'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import WebsiteSwitcher from '../components/WebsiteSwitcher'
import TrafficOverview from '../components/TrafficOverview'
import { sampleWebsites } from '../data/sampleWebsites'

import { useWebsites } from '../hooks/useWebsites'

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

  if (loading) return <p role="status">Loading websites…</p>
  if (list.isError) return (
    <div>
      <p role="alert" className="mb-3 text-secondary">{list.error.message}</p>
      <button className="min-h-11 font-medium text-accent" disabled={list.isFetching}
        onClick={() => void list.refetch()}>Try again</button>
    </div>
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

  return (
    <>
      <h1 className="sr-only">Dashboard for {selected.name}</h1>
      <WebsiteSwitcher websites={sites} selected={selected}
        onSelect={id => navigate(`/dashboard/${id}`)} />
      <section className="mt-6 rounded-card border border-border bg-surface px-5 py-14 text-center">
        <h2 className="text-xl font-semibold">{selected.status === 'Waiting' ? 'Waiting for first event' : selected.status}</h2>
        <p className="mt-2 wrap-anywhere text-sm text-secondary">
          {selected.lastEventAt
            ? `Last accepted page view: ${new Date(selected.lastEventAt).toLocaleString()}`
            : `No page views have been recorded for ${selected.domain}.`}
        </p>
        <div className="mt-3"><Installation key={selected.id} site={selected} /></div>
        <Link to="/demo" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-accent hover:underline">
          Explore sample analytics
        </Link>
      </section>
    </>
  )
}

function DemoDashboard() {
  const dateButton = useRef<HTMLButtonElement>(null)
  const [compare, setCompare] = useState(false)
  const [range, setRange] = useState(defaultRange)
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
      <h1 className="sr-only">Dashboard for {selected.name}</h1>
      <div className="flex flex-col items-start gap-3 xl:flex-row xl:items-center">
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-5">
          <WebsiteSwitcher
            websites={sampleWebsites}
            selected={selected}
            onSelect={switchWebsite}
          />
          <ActiveVisitors key={selected.id} site={selected} />
        </div>
        <div className="grid w-full grid-cols-[auto_auto_1fr] items-center gap-x-1.5 gap-y-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3 xl:ml-auto">
          <span className="col-start-1 row-start-1 whitespace-nowrap rounded-badge bg-selected px-1.5 py-1 text-[11px] font-medium sm:px-2 sm:text-xs">
            <span className="max-[370px]:sr-only">Demo &middot; </span>Sample data
          </span>
          <button type="button" aria-pressed={compare} onClick={() => setCompare(value => !value)}
            className="col-start-2 row-start-1 min-h-11 whitespace-nowrap rounded-control border border-control-border px-2 text-xs font-medium sm:px-3 sm:text-sm hover:bg-surface-muted aria-pressed:border-accent aria-pressed:bg-selected aria-pressed:text-accent">
            {compare && <span className="hidden sm:inline" aria-hidden="true">✓ </span>}Compare
          </button>
          <DateFilter triggerRef={dateButton} range={range} onChange={setRange} />
        </div>
      </div>
      <ReportBoundary key={selected.id}>
        <TrafficOverview site={selected} range={range} compare={compare}
          onChangeDates={() => {
            dateButton.current?.focus()
            dateButton.current?.click()
          }} />
      </ReportBoundary>
    </>
  )
}

export default Dashboard
