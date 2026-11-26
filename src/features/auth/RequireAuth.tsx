import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { RoleSlug } from '@/types/domain'
import { homeFor, LOGIN_PATH, useSession, type Portal } from './session'

/**
 * Sends guests to the sign-in page of the area they tried to open (then back),
 * and users with the wrong role to their own home. The admin area always points to
 * /admin/login, never to the unlisted super admin console.
 */
export function RequireAuth({ roles, portal = 'customer', children }: { roles?: RoleSlug[]; portal?: Portal; children: ReactNode }) {
  const user = useSession()
  const location = useLocation()
  if (!user) return <Navigate to={LOGIN_PATH[portal]} replace state={{ from: location.pathname + location.search }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return <>{children}</>
}
