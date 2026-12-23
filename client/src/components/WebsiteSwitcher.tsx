import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { PiCaretDown, PiCheck, PiGlobeSimple } from 'react-icons/pi'
import type { Website } from '../data/sampleWebsites'

type WebsiteSwitcherProps = {
  websites: Website[]
  selected: Website
  onSelect: (id: string) => void
}

function WebsiteLabel({ site }: { site: Website }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold">{site.name}</span>
      <span className="block truncate text-[13px] text-secondary">{site.domain}</span>
    </span>
  )
}

function WebsiteSwitcher({ websites, selected, onSelect }: WebsiteSwitcherProps) {
  const listId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  // The URL owns the selection. A null highlight means the picker is closed.
  const [highlight, setHighlight] = useState<number | null>(null)
  const open = highlight !== null
  const selectedIndex = websites.findIndex((site) => site.id === selected.id)

  useEffect(() => {
    if (highlight !== null) {
      list.current?.children[highlight]?.scrollIntoView({ block: 'nearest' })
    }
  }, [highlight])

  function choose(site: Website) {
    setHighlight(null)
    trigger.current?.focus()
    if (site.id !== selected.id) onSelect(site.id)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = websites.length - 1
    switch (event.key) {
      case 'ArrowDown':
        setHighlight(open ? Math.min(highlight + 1, last) : selectedIndex)
        break
      case 'ArrowUp':
        setHighlight(open ? Math.max(highlight - 1, 0) : selectedIndex)
        break
      case 'Home':
        setHighlight(0)
        break
      case 'End':
        setHighlight(last)
        break
      case 'Enter':
      case ' ':
        if (!open) return
        choose(websites[highlight])
        break
      case 'Escape':
        if (!open) return
        setHighlight(null)
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div className="relative w-full sm:w-72 sm:shrink-0">
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={`Website: ${selected.name}, ${selected.domain}`}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${highlight}` : undefined}
        onClick={(event) => {
          event.currentTarget.focus()
          setHighlight(open ? null : selectedIndex)
        }}
        onBlur={() => setHighlight(null)}
        onKeyDown={handleKeyDown}
        className="flex w-full items-center gap-3 rounded-dropdown border border-control-border
          bg-surface px-3 py-2 text-left hover:bg-surface-muted aria-expanded:border-accent
          motion-safe:transition-colors motion-safe:duration-150"
      >
        <PiGlobeSimple size={20} className="shrink-0 text-secondary" aria-hidden="true" />
        <WebsiteLabel site={selected} />
        <PiCaretDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-secondary motion-safe:transition-transform motion-safe:duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          aria-label="Websites"
          // Keep focus on the trigger until a click selects the option.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-[min(20rem,55dvh)] overflow-y-auto
            rounded-dropdown border border-border bg-surface p-1 shadow-lg
            motion-safe:transition-[opacity,translate] motion-safe:duration-150
            motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0"
        >
          {websites.map((site, index) => (
            <li
              key={site.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={site.id === selected.id}
              onMouseEnter={() => setHighlight(index)}
              onClick={() => choose(site)}
              className={`flex cursor-pointer items-center gap-3 rounded-control px-3 py-2.5
                motion-safe:transition-colors motion-safe:duration-150
                ${highlight === index ? 'bg-selected' : 'bg-surface'}`}
            >
              <WebsiteLabel site={site} />
              {site.id === selected.id && (
                <PiCheck size={18} className="shrink-0 text-accent" aria-hidden="true" />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default WebsiteSwitcher
