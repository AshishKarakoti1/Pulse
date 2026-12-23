import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import WebsiteSwitcher from '../components/WebsiteSwitcher'
import TrafficOverview from '../components/TrafficOverview'
import { sampleWebsites } from '../data/sampleWebsites'

function Dashboard({ demo = false }: { demo?: boolean }) {
  const { websiteId } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const siteId = demo ? (params.get('site') ?? 'oakly') : websiteId

  if (!siteId && !demo) {
    return <Navigate to="/dashboard/oakly" replace />
  }

  const selected = sampleWebsites.find((site) => site.id === siteId)

  function switchWebsite(id: string) {
    if (demo) {
      const next = new URLSearchParams(params)
      next.set('site', id)
      setParams(next)
    } else {
      navigate(`/dashboard/${id}`)
    }
  }

  if (!selected) {
    return (
      <>
        <h1 className="text-2xl font-semibold">Sample website unavailable</h1>
        <Link to={demo ? '/demo' : '/dashboard'} className="mt-3 inline-block text-sm text-accent underline">
          Return to Oakly
        </Link>
      </>
    )
  }

  return (
    <>
      <h1 className="sr-only">Dashboard for {selected.name}</h1>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <WebsiteSwitcher
          websites={sampleWebsites}
          selected={selected}
          onSelect={switchWebsite}
        />
        <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
          <span className="rounded-badge bg-selected px-2 py-1 text-xs font-medium">
            {demo ? 'Demo · Sample data' : 'Sample data'}
          </span>
          <span className="text-[13px] text-secondary">22 Dec 2026 · Through 18:00 UTC</span>
        </div>
      </div>
      <TrafficOverview site={selected} />
    </>
  )
}

export default Dashboard
