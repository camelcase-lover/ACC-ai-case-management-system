// src/routes/ProtectedRoute.jsx
// Route guard for officer-only routes (demo-only gate, no real auth).
// Plain JavaScript (no TypeScript).

import { Navigate } from 'react-router-dom'

/**
 * Protects routes that require officer authentication.
 * MVP: demo-only gate — allows access if user has officer role.
 * Future: replace with real auth/RBAC.
 * @param {Object} props
 * @param {string} props.userRole - current user role
 * @param {React.ReactNode} props.children - route element to render
 * @returns {React.ReactNode}
 */
export default function ProtectedRoute({ userRole, children }) {
  const isOfficer = userRole === 'acc_officer' || userRole === 'admin' || userRole === 'investigator'

  if (!isOfficer) {
    return <Navigate to="/" replace />
  }

  return children
}
