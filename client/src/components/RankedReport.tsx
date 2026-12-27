import type { RankedRow } from '../types/analytics'
import { useRef } from 'react'
import { PiArrowUpRight, PiGlobeSimple, PiX } from 'react-icons/pi'

type Props = {
  title: string
  unit: 'Page views' | 'Arrivals'
  rows: RankedRow[]
}

export default function RankedReport({ title, unit, rows }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const total = rows.reduce((sum, row) => sum + row.count, 0)
  const source = unit === 'Arrivals'

  function table(limit: number) {
    return (
      <table className="w-full table-fixed text-right text-sm tabular-nums">
        <caption className="sr-only">{title} by {unit.toLowerCase()} and share</caption>
        <thead className="text-xs text-secondary">
          <tr>
            <th scope="col" className="py-3 text-left font-medium">{source ? 'Source' : 'Path'}</th>
            <th scope="col" className="w-20 font-medium">{unit}</th>
            <th scope="col" className="w-16 font-medium">Share</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, limit).map(({ label, count }) => {
            const share = total ? count / total * 100 : 0
            return (
              <tr key={label} className="border-t border-border">
                <th scope="row" className="py-2 text-left font-normal">
                  <div className="relative flex min-h-10 items-center gap-2 px-2">
                    <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-badge bg-selected"
                      style={{ width: share + '%' }} />
                    {source && <PiGlobeSimple className="relative shrink-0 text-secondary" size={16} aria-hidden="true" />}
                    <span className="relative min-w-0 wrap-anywhere">{label}</span>
                  </div>
                </th>
                <td className="font-medium">{count.toLocaleString('en-US')}</td>
                <td className="text-secondary">{share.toFixed(1)}%</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  }

  return (
    <section aria-label={title} className="flex min-w-0 flex-col rounded-card border border-border bg-surface p-4 md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        {rows.length > 0 && (
          <button type="button" aria-label={'View all ' + title.toLowerCase()} aria-haspopup="dialog"
            className="flex min-h-10 items-center gap-1 text-sm font-medium text-accent hover:underline"
            onClick={() => dialog.current?.showModal()}>
            View all <PiArrowUpRight aria-hidden="true" />
          </button>
        )}
      </div>
      {rows.length ? table(5) : <p className="py-6 text-sm text-secondary">No {unit.toLowerCase()} in this period.</p>}
      <p className="mt-auto border-t border-border pt-4 text-sm text-secondary">
        {total.toLocaleString('en-US')} {unit.toLowerCase()} · {source ? 'Internal navigation excluded' : 'Repeat views included'}
      </p>
      <dialog ref={dialog} aria-label={title} closedby="any"
        onClick={event => {
          const modal = event.currentTarget
          // Older browsers without native backdrop dismissal.
          if ('closedBy' in HTMLDialogElement.prototype || event.target !== modal) return
          const { left, right, top, bottom } = modal.getBoundingClientRect()
          const { clientX: x, clientY: y } = event
          if (x < left || x > right || y < top || y > bottom) modal.close()
        }}
        className="report-dialog overscroll-contain fixed inset-0 m-auto h-dvh max-h-dvh w-full max-w-full overflow-auto bg-surface p-4 text-primary backdrop:bg-black/40 sm:h-fit sm:max-h-[85dvh] sm:max-w-2xl sm:rounded-card sm:border sm:border-border sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" aria-label="Close report" onClick={() => dialog.current?.close()}
            className="grid size-11 place-items-center rounded-control hover:bg-surface-muted">
            <PiX size={20} aria-hidden="true" />
          </button>
        </div>
        {table(rows.length)}
        {source && <p className="mt-4 text-sm text-secondary">Direct / unknown includes arrivals without a recorded referrer.</p>}
      </dialog>
    </section>
  )
}
