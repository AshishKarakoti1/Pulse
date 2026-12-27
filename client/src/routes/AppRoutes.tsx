import { Routes, Route } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from './SessionGate'
import Login from '../pages/Login'
import Register from '../pages/Register'
import DashboardLayout from '../layouts/DashboardLayout'
import Landing from '../pages/Landing'
import Dashboard from '../pages/Dashboard'
import Websites from '../pages/Websites'
import Settings from '../pages/Settings'
import PlaceholderPage from '../pages/PlaceholderPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route element={<GuestRoute />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<DashboardLayout demo />}>
        <Route path="demo" element={<Dashboard demo />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="dashboard/:websiteId?" element={<Dashboard />} />
          <Route path="websites" element={<Websites />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<PlaceholderPage title="404 - Page Not Found" />} />
    </Routes>
  )
}

export default AppRoutes
