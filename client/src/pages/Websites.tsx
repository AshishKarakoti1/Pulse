import { Link, useSearchParams } from 'react-router-dom'
import { PiArrowRight } from 'react-icons/pi'
import { sampleWebsites } from '../data/sampleWebsites'

function Websites() {
  const [params] = useSearchParams()

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight md:text-[28px]">Websites</h1>
      <p className="mt-2 text-sm text-secondary">Sample data · 22 Dec 2026 at 18:00 UTC</p>
      <div className="mt-6 rounded-card border border-border bg-surface">
        <table className="block w-full text-left text-sm md:table">
          <caption className="sr-only">Sample websites and tracking status</caption>
          <thead className="hidden text-secondary md:table-header-group">
            <tr className="border-b border-border">
              {['Website', 'Status', 'Last event (UTC)', 'Analytics'].map((label) => (
                <th key={label} scope="col" className="px-5 py-4 font-medium">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="block divide-y divide-border md:table-row-group">
            {sampleWebsites.map((site) => (
              <tr key={site.id} className="grid gap-3 p-4 md:table-row">
                <th scope="row" className="font-medium md:p-5">
                  {site.name}
                  {params.get('site') === site.id && (
                    <span className="ml-2 rounded-badge bg-selected px-2 py-1 text-xs">Selected</span>
                  )}
                  <div className="mt-1 font-normal text-secondary wrap-anywhere">{site.domain}</div>
                </th>
                <td className="text-positive md:p-5">Active</td>
                <td className="tabular-nums md:p-5">
                  <span className="md:hidden">Last event · </span>
                  {site.lastEvent}<span className="md:hidden"> UTC</span>
                </td>
                <td className="md:px-5">
                  <Link
                    to={`/dashboard/${site.id}`}
                    className="inline-flex min-h-11 items-center gap-2 font-medium text-accent hover:underline"
                  >
                    View dashboard<span className="sr-only"> for {site.name}</span>
                    <PiArrowRight aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default Websites
