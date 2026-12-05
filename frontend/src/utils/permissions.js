// src/utils/permissions.js
// Permission and role-checking utilities for ACC frontend.
// Plain JavaScript (no TypeScript).

import { USER_ROLES } from './constant'

/**
 * Check if a user has a specific role.
 * @param {string} userRole
 * @param {string} requiredRole
 * @returns {boolean}
 */
export function hasRole(userRole, requiredRole) {
  return userRole === requiredRole
}

/**
 * Check if a user is an ACC officer.
 * @param {string} userRole
 * @returns {boolean}
 */
export function isOfficer(userRole) {
  return userRole === USER_ROLES.OFFICER
}

/**
 * Check if a user is a citizen.
 * @param {string} userRole
 * @returns {boolean}
 */
export function isCitizen(userRole) {
  return userRole === USER_ROLES.CITIZEN
}

/**
 * Check if a user can access officer routes.
 * @param {string} userRole
 * @returns {boolean}
 */
export function canAccessOfficerRoutes(userRole) {
  return userRole === USER_ROLES.OFFICER || userRole === USER_ROLES.ADMIN || userRole === USER_ROLES.INVESTIGATOR
}

/**
 * Check if a user can access citizen routes.
 * @param {string} userRole
 * @returns {boolean}
 */
export function canAccessCitizenRoutes(userRole) {
  return Object.values(USER_ROLES).includes(userRole)
}

/**
 * Get allowed routes for a role.
 * @param {string} userRole
 * @returns {string[]}
 */
export function getAllowedRoutes(userRole) {
  const citizenRoutes = ['/', '/submit', '/track', '/rights']
  const officerRoutes = [
    '/officer/dashboard',
    '/officer/complaints',
    '/officer/cases',
    '/officer/tasks',
  ]
  if (userRole === USER_ROLES.CITIZEN) return citizenRoutes
  if (canAccessOfficerRoutes(userRole)) return [...citizenRoutes, ...officerRoutes]
  return citizenRoutes
}

/**
 * Check if a route is allowed for a role.
 * @param {string} userRole
 * @param {string} route
 * @returns {boolean}
 */
export function isRouteAllowed(userRole, route) {
  return getAllowedRoutes(userRole).includes(route)
}
