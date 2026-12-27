import { useRef, type Ref } from 'react'
import { PiCalendarBlank } from 'react-icons/pi'
import type { Calendar, DateRange } from '../data/dateRange'

type Props = {
  calendar: Calendar
  triggerRef: Ref<HTMLButtonElement>
  range: DateRange
  onChange: (range: DateRange) => void
}

const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric',
})

export default function DateFilter({ calendar, triggerRef, range, onChange }: Props) {
  const { earliest, presets, today, cutoff } = calendar
  const dialog = useRef<HTMLDialogElement>(null)

  const endInput = useRef<HTMLInputElement>(null)

  function openDates() {
    endInput.current?.form?.reset()
    endInput.current?.setCustomValidity('')
    dialog.current?.showModal()
  }

  function apply(next: DateRange) {
    onChange(next)
    dialog.current?.close()
  }

  return (
    <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-3">
      <button ref={triggerRef} type="button" aria-haspopup="dialog" onClick={openDates}
        className="col-start-3 row-start-1 flex min-h-11 items-center justify-center gap-1 whitespace-nowrap rounded-control border border-control-border bg-surface px-1.5 text-xs font-medium sm:gap-2 sm:px-3 sm:text-sm hover:bg-surface-muted">
        <PiCalendarBlank className="hidden min-[375px]:block" size={18} aria-hidden="true" />
        {range.label}
      </button>
      <span aria-live="polite" className="col-span-3 row-start-2 text-xs text-secondary sm:text-[13px]">
        {format.formatRange(new Date(range.from), new Date(range.to))}
        {range.to === today ? ' through ' + cutoff : ''} UTC
      </span>
      <dialog ref={dialog} aria-labelledby="dates-title" closedby="any"
        onClick={event => {
          const modal = event.currentTarget
          if ('closedBy' in HTMLDialogElement.prototype || event.target !== modal) return
          const { left, right, top, bottom } = modal.getBoundingClientRect()
          const { clientX: x, clientY: y } = event
          if (x < left || x > right || y < top || y > bottom) modal.close()
        }}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[90dvh] overscroll-contain w-full max-w-md overflow-auto rounded-t-card border border-border bg-surface p-5 text-primary shadow-xl backdrop:bg-black/30 sm:inset-y-0 sm:my-auto sm:rounded-card">
        <h2 id="dates-title" className="font-semibold">Date range (UTC)</h2>
        <div className="my-4 grid grid-cols-2 gap-2">
          {presets.map(option => (
            <button key={option.label} type="button" aria-pressed={range.label === option.label}
              onClick={() => apply(option)}
              className="min-h-11 rounded-control border border-border text-sm last:col-span-2 hover:bg-surface-muted aria-pressed:bg-selected aria-pressed:text-accent">
              {option.label}
            </button>
          ))}
        </div>
        <form key={range.from + range.to} onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const from = String(data.get('from'))
          const to = String(data.get('to'))
          const end = endInput.current
          if (!end) return
          end.setCustomValidity(to < from ? 'End date must be on or after the start date.' : '')
          if (end.reportValidity()) apply({ label: 'Custom dates', from, to })
        }}>
          <fieldset className="grid gap-3 border-t border-border pt-3 text-sm">
            <legend className="pr-2 font-medium">Custom dates</legend>
            {(['from', 'to'] as const).map(field => (
              <label key={field} className="flex items-center justify-between gap-2">
                {field === 'from' ? 'Start' : 'End'}
                <input ref={field === 'to' ? endInput : undefined} name={field} type="date" required
                  min={earliest} max={today} defaultValue={range[field]}
                  onInput={() => endInput.current?.setCustomValidity('')}
                  className="min-h-11 min-w-0 rounded-control border border-control-border bg-surface px-2" />
              </label>
            ))}
          </fieldset>
          <div className="mt-5 flex justify-end gap-3 text-sm">
            <button type="button" className="px-3" onClick={() => dialog.current?.close()}>Cancel</button>
            <button className="min-h-11 rounded-control bg-action px-4 font-medium text-action-text">Apply dates</button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
