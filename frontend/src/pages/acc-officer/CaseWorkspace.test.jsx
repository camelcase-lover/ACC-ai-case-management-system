import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import CaseWorkspace from '@/pages/acc-officer/CaseWorkspace'

vi.mock('@/api/cases.jsx', () => ({
  getCase: vi.fn(),
}))
vi.mock('@/api/transactions.jsx', () => ({
  reviewTransaction: vi.fn(),
}))

import { getCase } from '@/api/cases.jsx'
const mockGetCase = vi.mocked(getCase)

const mockCase = {
  id: 'ACC-2026-0419',
  complaint: {
    reference: 'ACC-2026-0419',
    complainantName: 'David Mwangi Kamau',
    advocateName: 'Adv. Kelvin Ochieng Otieno',
    advocateFirm: 'P.105/14892/18',
    currency: 'KES',
    claimedAmount: '1450000',
  },
  aiSummary: {
    overview: 'Complainant alleges wrongful retention of KES 1,450,000 land sale proceeds.',
    timeline: [
      { date: '2026-03-10', event: 'Complainant instructs Otieno & Associates for Kitengela land sale.' },
    ],
  },
  aiClassification: {
    primaryCategory: 'Withholding Client Funds',
    confidence: 0.94,
    recommendedTrack: 'Section 53(4)(b) Prosecution / Disciplinary Tribunal',
  },
  documents: [
    { id: 'DOC-101', name: 'Sale_Agreement_KJD_44812.pdf', size: '1.8 MB', ocrExcerpt: 'CLAUSE 4: Completion balance...' },
  ],
  investigationNotes: [],
  similarCases: [],
  transactions: [],
}

const renderWorkspace = (caseId = 'ACC-2026-0419') =>
  render(
    <MemoryRouter initialEntries={['/officer/cases/' + caseId]}>
      <Routes>
        <Route path="/officer/cases/:caseId" element={<CaseWorkspace />} />
      </Routes>
    </MemoryRouter>
  )

describe('CaseWorkspace.jsx', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetCase.mockResolvedValue(mockCase)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the case workspace header with case title and LSK number', async () => {
    renderWorkspace()

    await waitFor(() => {
      expect(screen.getByText(new RegExp(`${mockCase.id} — .*vs\\..*`))).toBeInTheDocument()
    })
    expect(screen.getByText(/P\.105\/14892\/18/)).toBeInTheDocument()
    expect(screen.getByText(/Issue Notice/i)).toBeInTheDocument()
  })

  it('renders left column tabs: Case Brief & Timeline, Evidence & OCR, Officer Notes', async () => {
    renderWorkspace()

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /Case Brief & Timeline/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /Evidence & OCR/ })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /Officer Notes/ })).toBeInTheDocument()
    })
  })

  it('renders right column tabs: AI Triage, Legal Assistant, Similar Cases', async () => {
    renderWorkspace()

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /AI Triage/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /Legal Assistant/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /Similar Cases/ })).toBeInTheDocument()
    })
  })

  it('shows Case Brief & Timeline tab content by default', async () => {
    renderWorkspace()

    await waitFor(() => {
      expect(screen.getByText(/Complainant alleges wrongful retention/i)).toBeInTheDocument()
    })
  })

  it('switches to Evidence & OCR tab when clicked', async () => {
    renderWorkspace()

    await waitFor(() => {
      fireEvent.click(screen.getByRole('tab', { name: /Evidence & OCR/ }))
    })
    expect(screen.getByText('Sale_Agreement_KJD_44812.pdf')).toBeInTheDocument()
  })

  it('switches to Officer Notes tab when clicked', async () => {
    renderWorkspace()

    await waitFor(() => {
      fireEvent.click(screen.getByRole('tab', { name: /Officer Notes/ }))
    })
    expect(screen.getByPlaceholderText(/Add an investigation note/i)).toBeInTheDocument()
  })

  it('shows AI Triage tab content with category and confidence', async () => {
    renderWorkspace()

    await waitFor(() => {
      fireEvent.click(screen.getByRole('tab', { name: /AI Triage/ }))
    })
    expect(screen.getByText(/Withholding Client Funds/i)).toBeInTheDocument()
    expect(screen.getByText(/94% AI/)).toBeInTheDocument()
  })

  it('shows Similar Cases tab content', async () => {
    renderWorkspace()

    await waitFor(() => {
      fireEvent.click(screen.getByRole('tab', { name: /Similar Cases/ }))
    })
    expect(screen.queryByText(/ACC-2024-0892/)).not.toBeInTheDocument()
  })
})
