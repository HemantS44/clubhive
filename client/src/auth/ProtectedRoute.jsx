import { Navigate } from 'react-router-dom'
import { roleHome } from '../api/auth'
import { Loading } from '../components/ui'
import { useAuth } from './AuthContext'

// roles uses the API role names: 'student', 'coordinator', 'admin' (faculty).
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()

  if (loading) return <Loading fullscreen label="Checking your session…" />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={roleHome(user.role)} replace />

  return children
}
