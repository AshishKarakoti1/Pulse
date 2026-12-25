(() => {
  const siteId = document.currentScript?.dataset.siteId
  if (!siteId || window.__pulseTrackerInstalled) return

  // Resolve the API from the Pulse script, never from the visitor's site.
  const source = new URL(document.currentScript.src)
  const endpoint = source.hostname === 'localhost'
    ? 'http://localhost:5000/api/track'
    : new URL('/api/track', source.origin).href

  let previousPath
  const publicSegments = new Set([
    'home', 'shop', 'products', 'product', 'collections', 'categories',
    'about', 'contact', 'cart', 'wishlist', 'checkout', 'login', 'register',
    'account', 'orders', 'profile', 'reset-password', 'search', 'blog',
    'projects', 'portfolio', 'settings', 'dashboard'
  ])

  function safePath(path) {
    if (path === '/') return '/'
    const segments = path.split('/').filter(Boolean).slice(0, 8)
    return '/' + segments.map(part => publicSegments.has(part) ? part : ':private').join('/')
  }

  function getEntry() {
    const navigation = performance.getEntriesByType('navigation')[0]
    if (navigation?.type === 'reload' || navigation?.type === 'back_forward') {
      return { isEntry: false, referrer: null }
    }

    if (document.referrer) {
      try {
        const source = new URL(document.referrer)
        if (source.hostname === location.hostname) {
          return { isEntry: false, referrer: null }
        }
        if (source.protocol === 'https:' || source.protocol === 'http:') {
          return { isEntry: true, referrer: source.hostname }
        }
      } catch {
        // An unreadable referrer has no known source.
      }
    }
    return { isEntry: true, referrer: null }
  }

  function handleNavigation() {
    try {
      const path = window.location.pathname
      if (path === previousPath) return
      const entry = previousPath === undefined
        ? getEntry()
        : { isEntry: false, referrer: null }
      previousPath = path
      const event = { siteId, path: safePath(path), ...entry }

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
      }).catch(() => {})
    } catch {
      // Analytics must never interrupt host navigation.
    }
  }

  window.__pulseTrackerInstalled = true
  for (const method of ['pushState', 'replaceState']) {
    const original = history[method]
    history[method] = function (...args) {
      const result = original.apply(this, args)
      handleNavigation()
      return result
    }
  }

  window.addEventListener('popstate', handleNavigation)
  handleNavigation()
})()
