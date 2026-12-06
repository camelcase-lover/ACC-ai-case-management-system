import { describe, it, expect } from 'vitest'
import {
  CASE_STATUSES,
  MISCONDUCT_CATEGORIES,
  USER_ROLES,
  SEVERITY_LEVELS,
} from '@/utils/constant'

describe('constant.js - reference data integrity', () => {
  describe('CASE_STATUSES', () => {
    it('has all 7 status steps in order', () => {
      expect(CASE_STATUSES).toHaveLength(7)
      expect(CASE_STATUSES.map((s) => s.key)).toEqual([
        'submitted',
        'triage',
        'awaiting_info',
        'investigation',
        'ihadr_mediation',
        'tribunal_referral',
        'resolved',
      ])
    })

    it('each status has key, label, labelSw, and step', () => {
      CASE_STATUSES.forEach((status) => {
        expect(status).toHaveProperty('key')
        expect(status).toHaveProperty('label')
        expect(status).toHaveProperty('labelSw')
        expect(status).toHaveProperty('step')
        expect(typeof status.key).toBe('string')
        expect(typeof status.label).toBe('string')
        expect(typeof status.labelSw).toBe('string')
        expect(typeof status.step).toBe('number')
      })
    })

    it('steps progress from 1 to 5', () => {
      const steps = CASE_STATUSES.map((s) => s.step)
      expect(steps[0]).toBe(1)
      expect(steps[steps.length - 1]).toBe(5)
    })
  })

  describe('MISCONDUCT_CATEGORIES', () => {
    it('is a non-empty array of strings', () => {
      expect(Array.isArray(MISCONDUCT_CATEGORIES)).toBe(true)
      expect(MISCONDUCT_CATEGORIES.length).toBeGreaterThan(0)
      MISCONDUCT_CATEGORIES.forEach((cat) => {
        expect(typeof cat).toBe('string')
        expect(cat.length).toBeGreaterThan(0)
      })
    })

    it('includes Withholding Client Funds', () => {
      expect(MISCONDUCT_CATEGORIES).toContain('Withholding Client Funds')
    })
  })

  describe('SEVERITY_LEVELS', () => {
    it('has HIGH, MEDIUM, LOW levels', () => {
      expect(SEVERITY_LEVELS).toHaveProperty('HIGH')
      expect(SEVERITY_LEVELS).toHaveProperty('MEDIUM')
      expect(SEVERITY_LEVELS).toHaveProperty('LOW')
    })

    it('each level has a label', () => {
      Object.values(SEVERITY_LEVELS).forEach((level) => {
        expect(level).toHaveProperty('label')
      })
    })
  })

  describe('USER_ROLES', () => {
    it('has citizen and officer roles', () => {
      expect(USER_ROLES.CITIZEN).toBe('citizen')
      expect(USER_ROLES.OFFICER).toBe('acc_officer')
    })
  })
})
