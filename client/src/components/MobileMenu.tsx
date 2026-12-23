import { useEffect, useRef } from 'react'
import { PiList, PiX } from 'react-icons/pi'
import { NavLink, useLocation } from 'react-router-dom'
import ThemeSwitcher from './ThemeSwitcher'

type MobileMenuProps = {
  links: { label: string; to: string }[]
}

function MobileMenu({ links }: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const location = useLocation()

  function closeMenu() {
    dialog.current?.close()
  }

  // Also dismiss the drawer on browser Back and Forward.
  useEffect(() => {
    closeMenu()
  }, [location])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 48rem)')
    desktop.addEventListener('change', closeMenu)
    return () => desktop.removeEventListener('change', closeMenu)
  }, [])

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="grid size-11 place-items-center rounded-control hover:bg-surface-muted"
      >
        <PiList size={22} aria-hidden="true" />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="menu-title"
        className="mobile-menu m-0 ml-auto h-dvh max-h-none w-full max-w-80 bg-surface text-primary backdrop:bg-black/45"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu()
        }}
      >
        <div className="min-h-full px-4">
          <div className="flex h-16 items-center justify-between border-b border-border">
            <h2 id="menu-title" className="font-semibold">Menu</h2>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={closeMenu}
              className="grid size-11 place-items-center rounded-control hover:bg-surface-muted"
            >
              <PiX size={20} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Main" className="grid gap-1 py-4">
            {links.map(({ label, to }) => (
              <NavLink
                key={label}
                to={to}
                onClick={closeMenu}
                className="flex min-h-12 items-center rounded-control px-3 text-sm font-medium
                  text-secondary hover:bg-surface-muted aria-[current=page]:bg-selected
                  aria-[current=page]:font-semibold aria-[current=page]:text-accent
                  aria-[current=page]:underline underline-offset-4"
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-4">
            <span className="text-sm font-medium">Theme</span>
            <ThemeSwitcher />
          </div>
        </div>
      </dialog>
    </div>
  )
}

export default MobileMenu
