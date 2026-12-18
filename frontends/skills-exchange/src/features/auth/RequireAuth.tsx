import { Navigate, Outlet, useLocation } from 'react-router'
import { Loading } from '../../components/ui'
import type { Role } from '../../api/types'
import { useAuth } from './useAuth'

export interface RequireAuthProps {
  role?: Role
}

export function RequireAuth({ role }: RequireAuthProps) {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return <Outlet />
}
