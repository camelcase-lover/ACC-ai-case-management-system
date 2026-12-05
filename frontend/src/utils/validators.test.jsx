import { describe, it, expect } from 'vitest'
import {
  required,
  email,
  phone,
  lskNumber,
  amount,
  date,
  file,
  compose,
} from '@/utils/validators'

describe('validators.js', () => {
  describe('required', () => {
    it('returns null for non-empty strings', () => {
      expect(required('hello')).toBeNull()
    })

    it('returns error for empty string', () => {
      expect(required('', 'Field')).toBe('Field is required')
    })

    it('returns error for null and undefined', () => {
      expect(required(null, 'Field')).toBe('Field is required')
      expect(required(undefined, 'Field')).toBe('Field is required')
    })
  })

  describe('email', () => {
    it('returns null for valid email', () => {
      expect(email('dmwangi.kamau@example.co.ke')).toBeNull()
    })

    it('returns error for invalid email', () => {
      expect(email('not-an-email')).toBe('Enter a valid email address')
    })

    it('returns null for empty value', () => {
      expect(email('')).toBeNull()
    })
  })

  describe('phone', () => {
    it('accepts +254 format', () => {
      expect(phone('+254712348910')).toBeNull()
    })

    it('accepts 07 format', () => {
      expect(phone('0712348910')).toBeNull()
    })

    it('rejects invalid phone', () => {
      expect(phone('123')).toBe('Enter a valid Kenyan phone number')
    })
  })

  describe('lskNumber', () => {
    it('accepts valid LSK number', () => {
      expect(lskNumber('P.105/14892/18')).toBeNull()
    })

    it('rejects invalid LSK number', () => {
      expect(lskNumber('INVALID')).toBe('Enter a valid LSK number (e.g. P.105/14892/18)')
    })
  })

  describe('amount', () => {
    it('accepts decimal amounts', () => {
      expect(amount('1450000.00')).toBeNull()
      expect(amount('180000')).toBeNull()
    })

    it('rejects invalid amounts', () => {
      expect(amount('abc')).toBe('Enter a valid amount')
      expect(amount('1.234')).toBe('Enter a valid amount')
    })
  })

  describe('date', () => {
    it('accepts valid ISO dates', () => {
      expect(date('2026-07-14')).toBeNull()
    })

    it('rejects invalid dates', () => {
      expect(date('not-a-date')).toBe('Enter a valid date (YYYY-MM-DD)')
      expect(date('2026-13-01')).toBe('Enter a valid date')
    })
  })

  describe('file', () => {
    it('accepts valid PDF file', () => {
      const f = new File(['content'], 'test.pdf', { type: 'application/pdf' })
      expect(file(f)).toBeNull()
    })

    it('rejects unsupported file type', () => {
      const f = new File(['content'], 'test.exe', { type: 'application/x-executable' })
      expect(file(f)).toContain('Unsupported file type')
    })

    it('rejects file exceeding size limit', () => {
      const f = new File(['x'.repeat(11 * 1024 * 1024)], 'big.pdf', { type: 'application/pdf' })
      expect(file(f)).toContain('exceeds 10 MB limit')
    })

    it('accepts empty value', () => {
      expect(file(null)).toBeNull()
    })
  })

  describe('compose', () => {
    it('returns null when all validators pass', () => {
      expect(compose('hello', [required])).toBeNull()
    })

    it('returns first error from validators', () => {
      const result = compose('', [required, email])
      expect(result).toBe('This field is required')
    })

    it('skips later validators after first error', () => {
      const result = compose('', [required, email])
      expect(result).not.toBe('Enter a valid email address')
    })
  })
})
