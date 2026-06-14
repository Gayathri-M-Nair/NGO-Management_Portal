import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import AdminRoute from './routes/AdminRoute'
import DashboardLayout from './layouts/DashboardLayout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import VolunteersPage from './pages/VolunteersPage'
import EventsPage from './pages/EventsPage'
import MyRegistrationsPage from './pages/MyRegistrationsPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(30, 27, 75, 0.9)',
              backdropFilter: 'blur(16px)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '0.75rem',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              fontSize: '0.875rem',
            },
            success: { iconTheme: { primary: '#34d399', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#fff' } },
          }}
        />

        <Routes>
          {/* ── Public ── */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ── All authenticated users ── */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard"        element={<DashboardPage />} />
              <Route path="/events"           element={<EventsPage />} />
              <Route path="/my-registrations" element={<MyRegistrationsPage />} />

              {/* ── Admin-only routes ── */}
              <Route element={<AdminRoute />}>
                <Route path="/volunteers" element={<VolunteersPage />} />
              </Route>
            </Route>
          </Route>

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
