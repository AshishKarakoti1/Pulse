import { useId } from 'react'
import { PiMoon, PiSun } from 'react-icons/pi'
import { useTheme } from '../context/ThemeContext'

const options = [
  { value: 'light', label: 'Light', Icon: PiSun },
  { value: 'dark', label: 'Dark', Icon: PiMoon },
] as const

function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const groupName = useId()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <>
      <button
        type="button"
        aria-label={`Switch to ${nextTheme} mode`}
        onClick={() => setTheme(nextTheme)}
        className="grid size-11 shrink-0 place-items-center rounded-control border border-border bg-surface-muted text-accent md:hidden"
      >
        {theme === 'dark' ? <PiMoon size={20} aria-hidden="true" /> : <PiSun size={20} aria-hidden="true" />}
      </button>
      <fieldset className="hidden rounded-card border border-border bg-surface-muted md:inline-flex">
        <legend className="sr-only">Theme</legend>

        {options.map(({ value, label, Icon }) => (
          <label key={value} title={label} className="grid size-11 cursor-pointer place-items-center">
            <input
              type="radio"
              name={groupName}
              value={value}
              checked={theme === value}
              onChange={() => setTheme(value)}
              className="peer sr-only focus-visible:outline-none"
            />
            <span className="sr-only">{label}</span>
            <span
              className="relative grid size-9 place-items-center rounded-control text-secondary
                hover:bg-surface hover:text-primary active:bg-selected
                peer-checked:bg-surface peer-checked:text-accent peer-checked:ring-1 peer-checked:ring-border
                peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent
                motion-safe:transition-colors motion-safe:duration-150"
            >
              <Icon size={18} aria-hidden="true" />
              {theme === value && (
                <span className="absolute bottom-1 h-0.5 w-3 rounded-full bg-current" />
              )}
            </span>
          </label>
        ))}
      </fieldset>
    </>
  )
}

export default ThemeSwitcher
