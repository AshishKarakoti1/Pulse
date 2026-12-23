import { Link, useParams } from 'react-router-dom'

type PlaceholderPageProps = {
  title: string
}

function PlaceholderPage({ title }: PlaceholderPageProps) {
  const { websiteId } = useParams()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="font-mono text-xs text-accent">
        PULSE
      </span>

      <h1 className="text-3xl font-semibold tracking-tight">
        {title}
      </h1>

      {websiteId && (
        <p className="text-sm text-secondary">
          Website ID: {websiteId}
        </p>
      )}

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