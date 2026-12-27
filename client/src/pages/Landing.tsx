import { useEffect, useMemo, useRef, useState } from 'react'
import { PiArrowRight, PiCalendar, PiChartLine, PiDevices, PiFileText, PiLink, PiList, PiMinus, PiPlus, PiPulse, PiX } from 'react-icons/pi'
import { Link } from 'react-router-dom'
import ReportBoundary from '../components/ReportBoundary'
import TrafficOverview from '../components/TrafficOverview'
import { createCalendar } from '../data/dateRange'
import { sampleWebsites } from '../data/sampleWebsites'
import { trafficReport } from '../data/trafficReport'
import Logo from '../components/Logo'
import ThemeSwitcher from '../components/ThemeSwitcher'

function LandingHeader() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function updateDivider() {
      setScrolled(window.scrollY > 0)
    }
    updateDivider()
    window.addEventListener('scroll', updateDivider)
    return () => window.removeEventListener('scroll', updateDivider)
  }, [])

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 64rem)')
    function closeOnDesktop() {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [open])

  function dismissMenu() {
    setOpen(false)
    toggle.current?.focus({ preventScroll: true })
  }

  return (
    <header
      className={`sticky top-0 z-30 border-b bg-page ${scrolled || open ? 'border-border' : 'border-transparent'}`}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          dismissMenu()
        }
      }}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <div className="mx-auto flex h-[71px] max-w-[1248px] items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="Pulse home" onClick={() => setOpen(false)} className="flex min-h-11 items-center">
          <Logo />
        </Link>
        <button
          ref={toggle}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="landing-nav"
          onClick={() => setOpen(!open)}
          className="grid size-11 place-items-center rounded-control hover:bg-surface-muted lg:hidden"
        >
          {open ? <PiX size={24} /> : <PiList size={24} />}
        </button>
        <div
          aria-hidden="true"
          onPointerDown={event => event.preventDefault()}
          onClick={dismissMenu}
          className={`fixed inset-x-0 top-[72px] bottom-0 bg-black/55 motion-safe:transition-opacity
            motion-safe:duration-150 lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        />
        <nav
          id="landing-nav"
          aria-label="Main"
          className={`${open ? 'visible opacity-100' : 'invisible opacity-0'}
            absolute inset-x-0 top-full z-10 flex motion-safe:transition-[opacity,visibility] motion-safe:duration-150
            lg:visible lg:opacity-100 lg:transition-none lg:max-h-none max-h-[calc(100dvh-72px)]
            flex-col gap-1.5 overflow-y-auto overscroll-contain border-b border-border bg-page p-4 text-sm font-medium
            lg:static lg:ml-12 lg:flex-1 lg:flex-row lg:items-center lg:gap-6 lg:overflow-visible lg:border-0 lg:p-0`}
        >
          <a href="#features" onClick={() => setOpen(false)}
            className="flex min-h-11 items-center text-secondary hover:text-accent">Features</a>
          <a href="#how-it-works" onClick={() => setOpen(false)}
            className="flex min-h-11 items-center text-secondary hover:text-accent">How it works</a>
          <a href="#faq" onClick={() => setOpen(false)}
            className="flex min-h-11 items-center text-secondary hover:text-accent">FAQ</a>
          <div className="flex lg:ml-auto"><ThemeSwitcher /></div>
          <Link to="/login" className="flex min-h-11 items-center hover:text-accent">Log in</Link>
          <Link to="/register" className="grid min-h-11 place-items-center rounded-control bg-action px-4 text-action-text hover:bg-action-hover">
            Get started
          </Link>
        </nav>
      </div>
    </header>
  )
}

function DashboardPreview() {
  const site = sampleWebsites.find(item => item.id === 'oakly')
  const report = useMemo(() => {
    if (!site) return null
    const calendar = createCalendar()
    return trafficReport(site, calendar.defaultRange, true, calendar)
  }, [site])

  if (!site || !report) return null

  return (
    <section aria-label="Oakly dashboard preview"
      className="mx-auto mt-12 max-w-[1080px] rounded-2xl border border-border bg-surface-muted p-3 text-left shadow-xl shadow-black/5 sm:mt-16 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-lg font-semibold tracking-tight">{site.name}</h2>
        <span className="rounded-badge bg-selected px-2 py-1 text-xs font-medium text-accent">Sample data</span>
        <p className="w-full text-sm text-secondary sm:ml-auto sm:w-auto">Last 30 days · UTC</p>
      </div>
      <TrafficOverview preview report={report} site={site} compare />
    </section>
  )
}

const features = [
  { Icon: PiPulse, title: 'Live visitors', text: 'See how many visitors were active in the last five minutes.' },
  { Icon: PiChartLine, title: 'Traffic overview', text: 'Follow daily visitor and page view trends to spot busy days.' },
  { Icon: PiFileText, title: 'Top pages', text: 'See which pages get the most views and how they rank.' },
  { Icon: PiLink, title: 'Traffic sources', text: 'Find out which sites send visitors your way.' },
  { Icon: PiDevices, title: 'Technology insights', text: 'Explore the devices, browsers and operating systems your visitors use.' },
  { Icon: PiCalendar, title: 'Date comparisons', text: 'Compare traffic with the previous period to see what changed.' },
]

const steps = [
  { title: 'Add your website', text: 'Create a Pulse account, then enter your website’s name and domain.' },
  { title: 'Install the tracking script', text: 'Copy the snippet from Pulse and add it to the pages you want to track.' },
  { title: 'Explore your analytics', text: 'Visit your site, then open your dashboard to see the first page views.' },
]

function LandingSections() {
  return (
    <div className="mx-auto max-w-[1080px] text-left">
      <section id="features" tabIndex={-1} aria-labelledby="features-title" className="scroll-mt-24 my-16 lg:my-28">
        <h2 id="features-title" className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          What you can learn about your traffic
        </h2>
        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
          {features.map(({ Icon, title, text }) => (
            <li key={title}>
              <Icon aria-hidden="true" className="text-accent" size={28} />
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-secondary">{text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section id="how-it-works" tabIndex={-1} aria-labelledby="setup-title"
        className="scroll-mt-24 border-t border-border pt-16 lg:pt-24">
        <h2 id="setup-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {steps.map(({ title, text }, index) => (
            <li key={title}>
              <div aria-hidden="true" className="flex items-center gap-4 font-mono text-sm font-medium text-accent">
                0{index + 1}<span className="h-px flex-1 bg-border" />
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-secondary">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

const questions = [
  {
    question: 'What is Pulse?',
    answer: 'Pulse is a web analytics dashboard. It shows how traffic changes over time, which pages people visit and where they come from.',
  },
  {
    question: 'How do I install Pulse on my website?',
    answer: 'Sign in, open Websites and add your domain. Copy the tracking snippet for that site into your shared HTML layout, then publish the change. Visit a page and check your dashboard for the first view.',
  },
  {
    question: 'Can I track multiple websites?',
    answer: 'Yes. Add each website separately and use its own tracking snippet. Switch between sites in the dashboard to view their reports.',
  },
  {
    question: 'How does Pulse count visitors?',
    answer: 'Pulse counts each visitor ID once per website per UTC day, then adds the daily counts. Three views from the same ID on Monday and one on Tuesday count as four page views and two visitors. This is an estimate of activity. Shared networks and changes to a device or connection can affect the count.',
  },
  {
    question: 'What information does Pulse collect?',
    answer: 'Each page view records the site, page path, time, entry status, referring domain when available, device type, browser and operating system. Pulse uses the IP address and browser user agent to create a daily ID for each site. The page view stores that ID instead of the raw IP address or user agent. Page views expire after 180 days.',
  },
  {
    question: 'Can I explore Pulse without creating an account?',
    answer: 'Yes. Open the live demo to switch between two sample websites, change dates and compare traffic. The demo uses sample data and requires no sign-in.',
  },
]

function LandingFAQ() {
  return (
    <section id="faq" tabIndex={-1} aria-labelledby="faq-title"
      className="mx-auto mt-16 grid max-w-[1080px] scroll-mt-24 gap-8 border-t border-border pt-16 text-left lg:mt-28 lg:grid-cols-3 lg:gap-10 lg:pt-24">
      <h2 id="faq-title" className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        Frequently asked questions
      </h2>
      <div className="divide-y divide-border border-b border-border lg:col-span-2">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-medium hover:text-accent sm:text-lg [&::-webkit-details-marker]:hidden">
              {question}
              <PiPlus aria-hidden="true" size={20} className="shrink-0 text-accent group-open:hidden" />
              <PiMinus aria-hidden="true" size={20} className="hidden shrink-0 text-accent group-open:block" />
            </summary>
            <p className="max-w-prose pb-6 leading-relaxed text-secondary">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function LandingActions({ signupFirst = false }: { signupFirst?: boolean }) {
  const demo = { to: '/demo', label: 'Explore live demo' }
  const signup = { to: '/register', label: 'Get started' }
  const [primary, secondary] = signupFirst ? [signup, demo] : [demo, signup]

  return (
    <div className="mx-auto mt-8 flex max-w-xs flex-col justify-center gap-3 font-medium sm:max-w-none sm:flex-row">
      <Link to={primary.to} className="flex min-h-12 items-center justify-center gap-2 rounded-control bg-action px-6 text-action-text hover:bg-action-hover">
        {primary.label} <PiArrowRight aria-hidden="true" size={18} />
      </Link>
      <Link to={secondary.to} className="grid min-h-12 place-items-center rounded-control border border-border bg-surface px-6 hover:bg-surface-muted">
        {secondary.label}
      </Link>
    </div>
  )
}

function LandingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1128px] flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <a href="#top" aria-label="Pulse, back to top" className="flex min-h-11 items-center"><Logo /></a>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 text-sm text-secondary [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a:hover]:text-accent">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#faq">FAQ</a>
          <Link to="/demo">Live demo</Link>
        </nav>
      </div>
    </footer>
  )
}

export default function Landing() {
  return (
    <>
      <LandingHeader />
      <main id="top" className="scroll-mt-24 mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6 lg:py-28">
        <h1 className="text-balance text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.08] font-semibold tracking-[-0.055em]">
          Know your website’s <span className="text-accent">pulse.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[580px] text-pretty leading-relaxed text-secondary sm:text-lg">
          See how many visitors reach your website, where they come from, and which pages they explore. All in one simple dashboard.
        </p>
        <LandingActions />
        <p className="mt-4 text-sm text-secondary">No account required to explore the demo.</p>
        <ReportBoundary>
          <DashboardPreview />
        </ReportBoundary>
        <LandingSections />
        <LandingFAQ />
        <section aria-labelledby="start-title" className="mx-auto mt-16 max-w-[1080px] border-t border-border pt-16 lg:mt-28 lg:pt-24">
          <h2 id="start-title" className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Understand your website better.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-pretty leading-relaxed text-secondary">
            Get started with Pulse and discover how visitors interact with your website.
          </p>
          <LandingActions signupFirst />
        </section>
      </main>
      <LandingFooter />
    </>
  )
}
