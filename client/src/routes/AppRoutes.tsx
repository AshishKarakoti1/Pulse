import { Routes, Route } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'
import Dashboard from '../pages/Dashboard'
import Websites from '../pages/Websites'
import Settings from '../pages/Settings'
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

      <Route element={<DashboardLayout demo />}>
        <Route path="demo" element={<Dashboard demo />} />
      </Route>

      <Route element={<DashboardLayout />}>
        <Route path="dashboard/:websiteId?" element={<Dashboard />} />
        <Route path="websites" element={<Websites />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="*"
        element={<PlaceholderPage title="404 — Page Not Found" />}
      />
    </Routes>
  )
}

export default AppRoutes
