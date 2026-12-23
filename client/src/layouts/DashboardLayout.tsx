import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import DemoHeader from '../components/DemoHeader'

const container = 'mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8 2xl:px-10'

function DashboardLayout({ demo = false }: { demo?: boolean }) {
  return (
    <div className="min-h-dvh bg-page">
      <a
        href="#main-content"
        className="fixed top-2 left-4 z-50 -translate-y-20 rounded-control bg-action px-4 py-2 text-action-text focus:translate-y-0"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className={container}>
          {demo ? <DemoHeader /> : <Navbar />}
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className={`${container} scroll-mt-32 py-6 sm:scroll-mt-20 md:py-8`}>
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
