import { describe, it, expect } from 'vitest'
import {
  hasRole,
  isOfficer,
  isCitizen,
  canAccessOfficerRoutes,
  canAccessCitizenRoutes,
  getAllowedRoutes,
  isRouteAllowed,
} from '@/utils/permissions'
import { USER_ROLES } from '@/utils/constant'

describe('permissions.js', () => {
  describe('hasRole', () => {
    it('returns true when roles match', () => {
      expect(hasRole(USER_ROLES.OFFICER, USER_ROLES.OFFICER)).toBe(true)
    })

    it('returns false when roles differ', () => {
      expect(hasRole(USER_ROLES.CITIZEN, USER_ROLES.OFFICER)).toBe(false)
    })
  })

  describe('isOfficer', () => {
    it('returns true for acc_officer role', () => {
      expect(isOfficer(USER_ROLES.OFFICER)).toBe(true)
    })

    it('returns false for citizen role', () => {
      expect(isOfficer(USER_ROLES.CITIZEN)).toBe(false)
    })
  })

  describe('isCitizen', () => {
    it('returns true for citizen role', () => {
      expect(isCitizen(USER_ROLES.CITIZEN)).toBe(true)
    })

    it('returns false for officer role', () => {
      expect(isCitizen(USER_ROLES.OFFICER)).toBe(false)
    })
  })

  describe('canAccessOfficerRoutes', () => {
    it('returns true for officer, admin, and investigator', () => {
      expect(canAccessOfficerRoutes(USER_ROLES.OFFICER)).toBe(true)
      expect(canAccessOfficerRoutes(USER_ROLES.ADMIN)).toBe(true)
      expect(canAccessOfficerRoutes(USER_ROLES.INVESTIGATOR)).toBe(true)
    })

    it('returns false for citizen', () => {
      expect(canAccessOfficerRoutes(USER_ROLES.CITIZEN)).toBe(false)
    })
  })

  describe('canAccessCitizenRoutes', () => {
    it('returns true for all defined roles', () => {
      Object.values(USER_ROLES).forEach((role) => {
        expect(canAccessCitizenRoutes(role)).toBe(true)
      })
    })
  })

  describe('getAllowedRoutes', () => {
    it('returns citizen routes for citizen role', () => {
      const routes = getAllowedRoutes(USER_ROLES.CITIZEN)
      expect(routes).toContain('/submit')
      expect(routes).toContain('/track')
    })

    it('returns citizen + officer routes for officer role', () => {
      const routes = getAllowedRoutes(USER_ROLES.OFFICER)
      expect(routes).toContain('/submit')
      expect(routes).toContain('/officer/dashboard')
      expect(routes).toContain('/officer/cases')
    })
  })

  describe('isRouteAllowed', () => {
    it('returns true for allowed routes', () => {
      expect(isRouteAllowed(USER_ROLES.OFFICER, '/officer/dashboard')).toBe(true)
    })

    it('returns false for disallowed routes', () => {
      expect(isRouteAllowed(USER_ROLES.CITIZEN, '/officer/dashboard')).toBe(false)
    })
  })
})
