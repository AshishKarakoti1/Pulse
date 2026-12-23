import { useLayoutEffect, useState, type ReactNode } from 'react'
import { parseTheme, ThemeContext, type Theme } from './ThemeContext'

const storageKey = 'pulse-theme'

function readTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(storageKey))
  } catch {
    return 'system'
  }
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
    const root = document.documentElement

    if (theme !== 'system') {
      root.dataset.theme = theme
      return
    }

    const darkMode = window.matchMedia('(prefers-color-scheme: dark)')

    function applySystemTheme() {
      root.dataset.theme = darkMode.matches ? 'dark' : 'light'
    }

    applySystemTheme()
    darkMode.addEventListener('change', applySystemTheme)

    return () => darkMode.removeEventListener('change', applySystemTheme)
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export default ThemeProvider
