import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

type AuthLayoutProps = {
  title: string
  children: ReactNode
}

export default function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-dvh flex-col px-5 py-8">
      <div className="mx-auto my-auto w-full max-w-[400px]">
        <header className="mb-9 flex">
          <Link to="/" aria-label="Pulse home"><Logo /></Link>
        </header>
        <h1 className="mb-6 text-[28px] font-semibold tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
  )
}
