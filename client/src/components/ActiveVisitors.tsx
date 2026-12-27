type Props = { count: number; sample?: boolean }

export default function ActiveVisitors({ count, sample = false }: Props) {
  return (
    <div className="shrink-0 text-sm" role="status" aria-atomic="true">
      <p className="flex items-center gap-2 font-medium">
        <span aria-hidden="true" className={'size-2 rounded-full ' + (count ? 'bg-live' : 'bg-muted')} />
        <span className="sr-only">Estimated </span>
        {count} active {count === 1 ? 'visitor' : 'visitors'}
      </p>
      <p className="mt-0.5 text-xs text-secondary">{sample && <>Live sample &middot; </>}Last 5 min</p>
    </div>
  )
}
