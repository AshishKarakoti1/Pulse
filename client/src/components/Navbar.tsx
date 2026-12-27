import { useLogout } from '../hooks/useAuth'
import { PiSignOut, PiUser } from 'react-icons/pi'
import { Link, NavLink, useMatch, useSearchParams } from 'react-router-dom'
import Logo from './Logo'
import MobileMenu from './MobileMenu'
import ThemeSwitcher from './ThemeSwitcher'

function Navbar() {
  const logout = useLogout()
  const dashboard = useMatch('/dashboard/:websiteId')
  const [params] = useSearchParams()
  const site = dashboard?.params.websiteId ?? params.get('site')

  // Keep the current site in the URL while visiting Websites or Settings.
  const siteId = site && site !== '.' && site !== '..' ? encodeURIComponent(site) : ''
  const siteQuery = siteId ? `?site=${siteId}` : ''
  const links = [
    { label: 'Dashboard', to: siteId ? `/dashboard/${siteId}` : '/dashboard' },
    { label: 'Websites', to: `/websites${siteQuery}` },
    { label: 'Settings', to: `/settings${siteQuery}` },
  ]

  const logoutButton = (
    <button
      type="button"
      disabled={logout.isPending}
      onClick={() => logout.mutate()}
      className="flex min-h-12 w-full items-center gap-2 whitespace-nowrap rounded-control px-3 text-sm font-medium
        text-secondary hover:bg-surface-muted hover:text-primary disabled:opacity-60 md:min-h-11 md:w-auto md:px-2"
    >
      <PiSignOut size={18} aria-hidden="true" />
      {logout.isPending ? 'Logging out...' : 'Log out'}
    </button>
  )

  return (
    <div className="flex min-h-[63px] flex-wrap items-center justify-between gap-1 md:grid md:grid-cols-[auto_1fr_auto] lg:grid-cols-[1fr_auto_1fr] md:gap-2">
      <Link to="/" aria-label="Pulse home" className="flex min-h-11 w-fit items-center rounded-control">
        <Logo />
      </Link>

      <nav aria-label="Main" className="hidden justify-self-center gap-7 self-stretch md:flex">
        {links.map(({ label, to }) => (
          <NavLink
            key={label}
            to={to}
            className="relative flex items-center text-sm font-medium text-secondary
              hover:text-primary focus-visible:-outline-offset-2
              aria-[current=page]:text-primary aria-[current=page]:after:absolute
              aria-[current=page]:after:inset-x-0 aria-[current=page]:after:bottom-0
              aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-accent
              motion-safe:transition-colors motion-safe:duration-150"
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center justify-self-end gap-1 md:gap-3">
        <ThemeSwitcher />
        <MobileMenu links={links}>
          {logoutButton}
          {logout.error && <p role="alert" className="px-3 text-sm text-negative">{logout.error.message}</p>}
        </MobileMenu>
        <Link
          to={`/settings${siteQuery}`}
          aria-label="Profile settings"
          title="Profile settings"
          className="hidden size-11 place-items-center rounded-full text-secondary hover:text-primary md:grid"
        >
          <span className="grid size-8 place-items-center rounded-full border border-border bg-surface-muted">
            <PiUser size={18} aria-hidden="true" />
          </span>
        </Link>
        <div className="relative hidden md:block">
          {logoutButton}
          {logout.error && (
            <p role="alert" className="absolute right-0 top-full mt-2 w-64 rounded-control border border-border bg-surface p-3 text-sm text-negative shadow-lg">
              {logout.error.message}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Navbar
