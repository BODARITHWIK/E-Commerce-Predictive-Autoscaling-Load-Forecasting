import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const auth = useAuthContext()

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requireAdmin && !auth.isAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}
