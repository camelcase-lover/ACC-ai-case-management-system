import { describe, it, expect } from 'vitest'
import { formatDate, formatDateTime, timeRemaining } from '@/utils/formatDate'

describe('formatDate.js', () => {
  describe('formatDate', () => {
    it('formats an ISO date string', () => {
      const result = formatDate('2026-07-14T09:14:00Z')
      expect(result).toContain('2026')
      expect(result).toContain('Jul')
      expect(result).toContain('14')
    })

    it('returns empty string for null input', () => {
      expect(formatDate(null)).toBe('')
      expect(formatDate('')).toBe('')
    })

    it('returns original string for invalid dates', () => {
      expect(formatDate('not-a-date')).toBe('not-a-date')
    })
  })

  describe('formatDateTime', () => {
    it('formats date and time', () => {
      const result = formatDateTime('2026-07-14T09:14:00Z')
      expect(result).toContain('2026')
      expect(result).toContain('Jul')
      expect(result).toContain('14')
    })

    it('returns empty string for null input', () => {
      expect(formatDateTime(null)).toBe('')
    })
  })

  describe('timeRemaining', () => {
    it('returns remaining time for future date', () => {
      const future = new Date(Date.now() + 86400000 * 2 + 3600000 * 3).toISOString()
      const result = timeRemaining(future)
      expect(result.days).toBeGreaterThanOrEqual(2)
      expect(result.overdue).toBe(false)
    })

    it('returns overdue flag for past date', () => {
      const past = new Date(Date.now() - 86400000).toISOString()
      const result = timeRemaining(past)
      expect(result.overdue).toBe(true)
    })

    it('returns zeros for null input', () => {
      const result = timeRemaining(null)
      expect(result).toEqual({ days: 0, hours: 0, minutes: 0, overdue: false })
    })
  })
})
