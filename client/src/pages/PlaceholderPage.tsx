import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import ThemeSwitcher from '../components/ThemeSwitcher'

type PlaceholderPageProps = {
  title: string
}

function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <Logo />

      <h1 className="text-3xl font-semibold tracking-tight">
        {title}
      </h1>

      <ThemeSwitcher />

      <Link
        to={title === 'Home' ? '/demo' : '/'}
        className="text-sm font-medium text-accent hover:underline"
      >
        {title === 'Home' ? 'Open demo' : 'Back to home'}
      </Link>
    </main>
  )
}

export default PlaceholderPage