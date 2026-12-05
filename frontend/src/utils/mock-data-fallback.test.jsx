import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '@/pages/acc-officer/Dashboard'
import { MOCK_CASES, OFFICER_KPIS } from '@/utils/constant'

// Verify that mock data is used as fallback when API is unavailable
describe('Mock-data fallback strategy', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('Dashboard renders from MOCK_CASES when no API available', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    // All mock cases should appear in the table
    MOCK_CASES.forEach((c) => {
      expect(screen.getByText(c.id)).toBeInTheDocument()
    })

    // KPI cards should use OFFICER_KPIS mock data
    OFFICER_KPIS.forEach((kpi) => {
      expect(screen.getByText(kpi.label)).toBeInTheDocument()
      expect(screen.getByText(String(kpi.value))).toBeInTheDocument()
    })
  })

  it('Mock case data has deterministic claim amounts', () => {
    MOCK_CASES.forEach((c) => {
      expect(typeof c.claimAmountKes).toBe('number')
      expect(c.claimAmountKes).toBeGreaterThan(0)
    })
  })

  it('Mock case data has LSK numbers in mono format', () => {
    MOCK_CASES.forEach((c) => {
      expect(c.advocate.lskNumber).toMatch(/^P\.\d+\/\d+\/\d+$/)
    })
  })

  it('Mock case data has valid status values', () => {
    const validStatuses = ['submitted', 'triage', 'awaiting_info', 'investigation', 'ihadr_mediation', 'tribunal_referral', 'resolved']
    MOCK_CASES.forEach((c) => {
      expect(validStatuses).toContain(c.status)
    })
  })

  it('Mock case severity values are valid', () => {
    const validSeverities = ['HIGH', 'MEDIUM', 'LOW']
    MOCK_CASES.forEach((c) => {
      expect(validSeverities).toContain(c.severity)
    })
  })
})
