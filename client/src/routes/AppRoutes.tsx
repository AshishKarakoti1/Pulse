import { Routes, Route } from 'react-router-dom'
import PlaceholderPage from '../pages/PlaceholderPage'

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<PlaceholderPage title="Home" />}
      />

      <Route
        path="/register"
        element={<PlaceholderPage title="Register" />}
      />

      <Route
        path="/login"
        element={<PlaceholderPage title="Login" />}
      />

      <Route
        path="/demo"
        element={<PlaceholderPage title="Demo" />}
      />

      <Route
        path="/dashboard"
        element={<PlaceholderPage title="Dashboard" />}
      />

      <Route
        path="/dashboard/:websiteId"
        element={<PlaceholderPage title="Website Analytics" />}
      />

      <Route
        path="/websites"
        element={<PlaceholderPage title="Websites" />}
      />

      <Route
        path="/settings"
        element={<PlaceholderPage title="Settings" />}
      />

      <Route
        path="*"
        element={<PlaceholderPage title="404 — Page Not Found" />}
      />
    </Routes>
  )
}

export default AppRoutes