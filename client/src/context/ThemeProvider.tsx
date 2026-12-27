import { useLayoutEffect, useState, type ReactNode } from 'react'
import { ThemeContext, type Theme } from './ThemeContext'

const storageKey = 'pulse-theme'

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage may be blocked.
  }

  // Start with the device appearance for new visitors and old System preferences.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setPreference] = useState<Theme>(readTheme)

  function setTheme(nextTheme: Theme) {
    setPreference(nextTheme)

    try {
      localStorage.setItem(storageKey, nextTheme)
    } catch {
      // The theme still works for this visit if storage is blocked.
    }
  }

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export default ThemeProvider
