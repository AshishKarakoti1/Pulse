import { Link } from 'react-router-dom'
import Logo from './Logo'
import ThemeSwitcher from './ThemeSwitcher'

function DemoHeader() {
  return (
    <div className="flex min-h-[63px] flex-wrap items-center justify-between gap-2 py-2">
      <Link to="/" aria-label="Pulse home" className="mr-auto flex min-h-11 items-center rounded-control">
        <Logo />
      </Link>
      <ThemeSwitcher />
      <Link
        to="/register"
        className="flex min-h-11 whitespace-nowrap items-center justify-center rounded-control bg-action px-3
          text-sm font-medium text-action-text hover:bg-action-hover min-[420px]:px-4 sm:ml-2"
      >
        Get started
      </Link>
    </div>
  )
}

export default DemoHeader
