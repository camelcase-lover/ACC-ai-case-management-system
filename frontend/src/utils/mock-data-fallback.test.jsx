import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '@/pages/acc-officer/Dashboard'
import { MOCK_CASES, OFFICER_KPIS } from '@/utils/constant'

vi.mock('@/api/cases.jsx', () => ({
  listComplaints: vi.fn(),
}))

import { listComplaints } from '@/api/cases.jsx'
const mockListComplaints = vi.mocked(listComplaints)

// Verify mock data renders correctly through the API layer
describe('Mock-data fallback strategy', () => {
  beforeEach(() => {
    mockListComplaints.mockReset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('Dashboard renders mock case data when API returns MOCK_CASES-derived items', async () => {
    const items = MOCK_CASES.map((c) => ({
      id: c.id,
      reference: c.id,
      complainantName: c.complainant.fullName,
      advocateName: c.advocate.fullName,
      primaryCategory: c.aiClassification.primaryCategory,
      confidence: c.aiClassification.confidence,
      claimedAmount: String(c.claimAmountKes),
      currency: 'KES',
      slaDueAt: c.slaDueAt,
      status: c.status,
      severity: c.severity,
    }))
    mockListComplaints.mockResolvedValue({ items, limit: 20, offset: 0, total: items.length })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('ACC-2026-0419')).toBeInTheDocument()
    })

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
