import { Link, Navigate, Outlet } from 'react-router-dom'
import { PiSpinnerGap } from 'react-icons/pi'
import { useSession } from '../hooks/useAuth'

function SessionGate({ guestOnly }: { guestOnly: boolean }) {
  const session = useSession(guestOnly ? 'guest' : 'protected')

  // A previously cached account may have signed out in another tab.
  if (session.isPending || (session.isFetching && !session.isFetchedAfterMount)) {
    return (
      <main className="grid min-h-dvh place-items-center px-5">
        <p role="status" className="flex items-center gap-2 text-sm text-secondary">
          <PiSpinnerGap aria-hidden="true" className="motion-safe:animate-spin" size={18} />
          Checking your session...
        </p>
      </main>
    )
  }

  if (session.isError) {
    return (
      <main className="grid min-h-dvh place-items-center px-5 text-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Couldn’t check your session</h1>
          <p role="alert" className="mt-2 text-sm text-secondary">
            Check your connection and try again.
          </p>
          <div className="mt-6 flex items-center justify-center gap-5 text-sm font-medium">
            <button
              type="button"
              className="h-11 rounded-control bg-action px-5 text-action-text hover:bg-action-hover disabled:opacity-70"
              disabled={session.isFetching}
              onClick={() => void session.refetch()}
            >
              {session.isFetching ? 'Retrying...' : 'Try again'}
            </button>
            <Link to="/demo" className="text-accent hover:underline">Explore demo</Link>
          </div>
        </div>
      </main>
    )
  }

  if (guestOnly && session.data) return <Navigate to="/websites" replace />
  if (!guestOnly && !session.data) return <Navigate to="/login" replace />
  return <Outlet />
}

export function ProtectedRoute() {
  return <SessionGate guestOnly={false} />
}

export function GuestRoute() {
  return <SessionGate guestOnly />
}
