import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import CaseWorkspace from '@/pages/acc-officer/CaseWorkspace'
import { MOCK_CASES } from '@/utils/constant'

vi.mock('@/api/cases.jsx', () => ({
  getCase: vi.fn(),
}))
vi.mock('@/api/transactions.jsx', () => ({
  reviewTransaction: vi.fn(),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

const renderWorkspace = (caseId = 'ACC-2026-0419') =>
  render(
    <MemoryRouter initialEntries={['/officer/cases/' + caseId]}>
      <Routes>
        <Route path="/officer/cases/:caseId" element={<CaseWorkspace />} />
      </Routes>
    </MemoryRouter>
  )

describe('CaseWorkspace.jsx', () => {
  it('renders the case workspace header with case title and LSK number', () => {
    renderWorkspace()

    const caseItem = MOCK_CASES[0]
    expect(screen.getByText(new RegExp(`${caseItem.id} — .*vs\\..*`))).toBeInTheDocument()
    expect(screen.getByText(/P\.105\/14892\/18/)).toBeInTheDocument()
    expect(screen.getByText(/Issue Notice/i)).toBeInTheDocument()
  })

  it('renders left column tabs: Case Brief & Timeline, Evidence & OCR, Officer Notes', () => {
    renderWorkspace()

    expect(screen.getByRole('tab', { name: /Case Brief & Timeline/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Evidence & OCR/ })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Officer Notes/ })).toBeInTheDocument()
  })

  it('renders right column tabs: AI Triage, Legal Assistant, Similar Cases', () => {
    renderWorkspace()

    expect(screen.getByRole('tab', { name: /AI Triage/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Legal Assistant/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Similar Cases/ })).toBeInTheDocument()
  })

  it('shows Case Brief & Timeline tab content by default', () => {
    renderWorkspace()

    expect(screen.getByText(/Complainant alleges wrongful retention/i)).toBeInTheDocument()
  })

  it('switches to Evidence & OCR tab when clicked', () => {
    renderWorkspace()

    fireEvent.click(screen.getByRole('tab', { name: /Evidence & OCR/ }))
    expect(screen.getByText('Sale_Agreement_KJD_44812.pdf')).toBeInTheDocument()
  })

  it('switches to Officer Notes tab when clicked', () => {
    renderWorkspace()

    fireEvent.click(screen.getByRole('tab', { name: /Officer Notes/ }))
    expect(screen.getByPlaceholderText(/Add an investigation note/i)).toBeInTheDocument()
  })

  it('shows AI Triage tab content with category and confidence', () => {
    renderWorkspace()

    fireEvent.click(screen.getByRole('tab', { name: /AI Triage/ }))
    expect(screen.getByText(/Withholding Client Funds/i)).toBeInTheDocument()
    expect(screen.getByText(/94% AI/)).toBeInTheDocument()
  })

  it('shows Similar Cases tab content', () => {
    renderWorkspace()

    fireEvent.click(screen.getByRole('tab', { name: /Similar Cases/ }))
    expect(screen.getByText(/ACC-2024-0892/)).toBeInTheDocument()
  })
})
