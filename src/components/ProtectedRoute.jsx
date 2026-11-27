import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ adminOnly = false }) {
  const { user, profile, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading || (adminOnly && user && !profile)) {
    return <p className="p-10 text-center text-muted">Loading…</p>
  }
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />
  return <Outlet />
}
