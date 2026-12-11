import { Navigate, Outlet, useLocation } from 'react-router-dom'

export default function RequireAuth() {
  const location = useLocation()
  const token = typeof localStorage === 'undefined' ? null : localStorage.getItem('acc_auth_token')

  if (!token) {
    return <Navigate to="/auth" replace state={{ returnTo: `${location.pathname}${location.search}` }} />
  }

  return <Outlet />
}
