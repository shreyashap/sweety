import { Navigate, Outlet } from 'react-router-dom'
import Spinner from './Spinner'
import { ROUTES } from '../constants/app'
import { useAuth } from '../context/authContext'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <Spinner />
  }

  if (!user) {
    return <Navigate to={ROUTES.login} replace />
  }

  return <Outlet />
}
