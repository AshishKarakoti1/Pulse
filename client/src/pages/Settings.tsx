import ThemeSwitcher from '../components/ThemeSwitcher'
import { useTheme } from '../context/ThemeContext'

function Settings() {
  const { theme } = useTheme()

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight md:text-[28px]">Settings</h1>
      <div className="mt-6 divide-y divide-border rounded-card border border-border bg-surface">
        <section className="flex flex-wrap items-center justify-between gap-4 p-4 md:p-6">
          <div>
            <h2 className="font-semibold">Appearance</h2>
            <p className="mt-1 text-sm text-secondary">
              {theme === 'system' ? 'Pulse follows your device theme.' : `Pulse uses the ${theme} theme in this browser.`}
            </p>
          </div>
          <ThemeSwitcher />
        </section>
        <section className="p-4 md:p-6">
          <h2 className="font-semibold">Account</h2>
          <p className="mt-1 text-sm text-secondary">
            You’re viewing sample data. Profile and password settings are unavailable in this preview.
          </p>
        </section>
      </div>
    </>
  )
}

export default Settings
