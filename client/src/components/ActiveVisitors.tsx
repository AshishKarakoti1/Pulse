import { useEffect, useState } from 'react'
import { activeVisitors, sampleDay, sampleNow } from '../data/sampleTraffic'
import type { SampleWebsite } from '../data/sampleWebsites'

function readActivity(site: SampleWebsite) {
  // The demo always reports the same UTC snapshot, even on historical reports.
  return activeVisitors(sampleDay(site), site.id, Date.parse(sampleNow))
}

export default function ActiveVisitors({ site }: { site: SampleWebsite }) {
  const [count, setCount] = useState(() => readActivity(site))

  useEffect(() => {
    let timer: number | undefined
    const refresh = () => setCount(readActivity(site))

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
  }, [site])

  return (
    <div className="shrink-0 text-sm" role="status" aria-atomic="true">
      <p className="flex items-center gap-2 font-medium">
        <span aria-hidden="true" className={'size-2 rounded-full ' + (count ? 'bg-live' : 'bg-muted')} />
        <span className="sr-only">Estimated </span>
        {count} active {count === 1 ? 'visitor' : 'visitors'}
      </p>
      <p className="mt-0.5 text-xs text-secondary">Live sample &middot; Last 5 min</p>
    </div>
  )
}
