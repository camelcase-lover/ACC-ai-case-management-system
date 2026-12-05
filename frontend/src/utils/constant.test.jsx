import { describe, it, expect } from 'vitest'
import {
  CASE_STATUSES,
  MISCONDUCT_CATEGORIES,
  OFFICER_KPIS,
  MOCK_CASES,
  MOCK_LEGAL_RAG_SEED,
  USER_ROLES,
} from '@/utils/constant'

describe('constant.js - mock data integrity', () => {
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

  describe('OFFICER_KPIS', () => {
    it('has 4 KPI cards', () => {
      expect(OFFICER_KPIS).toHaveLength(4)
    })

    it('each KPI has id, label, value, delta, tone', () => {
      OFFICER_KPIS.forEach((kpi) => {
        expect(kpi).toHaveProperty('id')
        expect(kpi).toHaveProperty('label')
        expect(kpi).toHaveProperty('value')
        expect(kpi).toHaveProperty('delta')
        expect(kpi).toHaveProperty('tone')
        expect(typeof kpi.value).toBe('number')
      })
    })
  })

  describe('MOCK_CASES', () => {
    it('has 2 mock cases', () => {
      expect(MOCK_CASES).toHaveLength(2)
    })

    it('each case has required fields', () => {
      MOCK_CASES.forEach((c) => {
        expect(c).toHaveProperty('id')
        expect(c).toHaveProperty('trackingCode')
        expect(c).toHaveProperty('status')
        expect(c).toHaveProperty('severity')
        expect(c).toHaveProperty('complainant')
        expect(c).toHaveProperty('advocate')
        expect(c).toHaveProperty('claimAmountKes')
        expect(c).toHaveProperty('narrative')
        expect(c).toHaveProperty('aiClassification')
        expect(c).toHaveProperty('aiSummary')
        expect(c).toHaveProperty('documents')
        expect(c).toHaveProperty('similarCases')
        expect(c).toHaveProperty('investigationNotes')
        expect(c).toHaveProperty('tasks')
      })
    })

    it('case IDs match the ACC reference format', () => {
      expect(MOCK_CASES[0].id).toBe('ACC-2026-0419')
      expect(MOCK_CASES[1].id).toBe('ACC-2026-0422')
    })

    it('advocate has LSK number in mono format', () => {
      expect(MOCK_CASES[0].advocate.lskNumber).toMatch(/^P\.\d+\/\d+\/\d+$/)
    })

    it('claimAmountKes is a number', () => {
      MOCK_CASES.forEach((c) => {
        expect(typeof c.claimAmountKes).toBe('number')
      })
    })

    it('aiClassification has category, confidence, recommendedTrack', () => {
      MOCK_CASES.forEach((c) => {
        expect(c.aiClassification).toHaveProperty('primaryCategory')
        expect(c.aiClassification).toHaveProperty('confidence')
        expect(c.aiClassification).toHaveProperty('recommendedTrack')
        expect(c.aiClassification.confidence).toBeGreaterThanOrEqual(0)
        expect(c.aiClassification.confidence).toBeLessThanOrEqual(1)
      })
    })

    it('documents have id, name, type, size, uploadedAt, ocrStatus', () => {
      MOCK_CASES.forEach((c) => {
        c.documents.forEach((doc) => {
          expect(doc).toHaveProperty('id')
          expect(doc).toHaveProperty('name')
          expect(doc).toHaveProperty('type')
          expect(doc).toHaveProperty('size')
          expect(doc).toHaveProperty('uploadedAt')
          expect(doc).toHaveProperty('ocrStatus')
        })
      })
    })

    it('similarCases have caseId, title, similarity, category, outcome', () => {
      MOCK_CASES.forEach((c) => {
        c.similarCases.forEach((sc) => {
          expect(sc).toHaveProperty('caseId')
          expect(sc).toHaveProperty('title')
          expect(sc).toHaveProperty('similarity')
          expect(sc).toHaveProperty('category')
          expect(sc).toHaveProperty('outcome')
          expect(sc.similarity).toBeGreaterThanOrEqual(0)
          expect(sc.similarity).toBeLessThanOrEqual(1)
        })
      })
    })
  })

  describe('MOCK_LEGAL_RAG_SEED', () => {
    it('has at least one seed entry', () => {
      expect(MOCK_LEGAL_RAG_SEED.length).toBeGreaterThan(0)
    })

    it('each entry has id, question, answer, citations', () => {
      MOCK_LEGAL_RAG_SEED.forEach((entry) => {
        expect(entry).toHaveProperty('id')
        expect(entry).toHaveProperty('question')
        expect(entry).toHaveProperty('answer')
        expect(entry).toHaveProperty('citations')
        expect(Array.isArray(entry.citations)).toBe(true)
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
