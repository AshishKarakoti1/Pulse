import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'

function App() {
  const { pathname, hash } = useLocation()
  const navigation = useNavigationType()
  const previousPath = useRef(pathname)

  useLayoutEffect(() => {
    const changedPage = previousPath.current !== pathname
    previousPath.current = pathname

    // Keep anchor jumps, history navigation and dashboard filters in place.
    if (changedPage && navigation !== 'POP' && !hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [pathname, hash, navigation])

  return <AppRoutes />
}

export default App
