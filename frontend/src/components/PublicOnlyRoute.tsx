import { Navigate, Outlet } from 'react-router-dom'
import Spinner from './Spinner'
import { ROUTES } from '../constants/app'
import { useAuth } from '../context/authContext'

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <Spinner />
  }

  if (user) {
    return <Navigate to={ROUTES.readings} replace />
  }

  return <Outlet />
}
