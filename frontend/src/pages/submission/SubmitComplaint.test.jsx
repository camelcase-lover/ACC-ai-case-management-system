import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SubmitComplaint from '@/pages/submission/SubmitComplaint'
import { MISCONDUCT_CATEGORIES } from '@/utils/constant'

vi.mock('@/api/complaints.jsx', () => ({
  createComplaint: vi.fn(() => Promise.resolve({ id: 'c-1', reference: 'ACC-2026-0419', status: 'submitted', createdAt: '2026-01-01T00:00:00Z' })),
  uploadDocument: vi.fn(() => Promise.resolve({ id: 'd-1', complaintId: 'c-1', originalFilename: 'file.pdf', mimeType: 'application/pdf', sizeBytes: 1000, processingStatus: 'pending', createdAt: '2026-01-01T00:00:00Z' })),
}))

vi.mock('@/api/documents.jsx', () => ({
  uploadDocument: vi.fn(() => Promise.resolve({ id: 'd-1', complaintId: 'c-1', originalFilename: 'file.pdf', mimeType: 'application/pdf', sizeBytes: 1000, processingStatus: 'pending', createdAt: '2026-01-01T00:00:00Z' })),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('SubmitComplaint.jsx', () => {
  it('renders the complaint intake form with all required fields', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /Lodge a Complaint Against an Advocate/i })).toBeInTheDocument()

    expect(screen.getByLabelText(/Advocate Full Name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Law Firm Name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/LSK Practicing Number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Dispute Category/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Disputed Amount \(KES\)/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Date of Incident/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Chronological Account of Events/i)).toBeInTheDocument()

    expect(screen.getByRole('button', { name: /Continue to Review/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Save Draft/i })).toBeInTheDocument()
  })

  it('displays the misconduct categories default value', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    const categoryInput = screen.getByLabelText(/Dispute Category/i)
    expect(categoryInput).toHaveValue(MISCONDUCT_CATEGORIES[0])
  })

  it('shows the LSK number in monospace font', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    const lskInput = screen.getByLabelText(/LSK Practicing Number/i)
    expect(lskInput).toHaveValue('P.105/14892/18')
    expect(lskInput).toHaveClass('font-mono')
  })

  it('shows the disputed amount in monospace font', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    const amountInput = screen.getByLabelText(/Disputed Amount \(KES\)/i)
    expect(amountInput).toHaveClass('font-mono')
  })

  it('shows an AI completeness check alert with missing document warning', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/AI Completeness Check:/)).toBeInTheDocument()
    expect(screen.getByText(/Recommended Document Missing/)).toBeInTheDocument()
  })

  it('displays evidence files in the file list table', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    expect(screen.getByText('Sale_Agreement_KJD_44812.pdf')).toBeInTheDocument()
    expect(screen.getByText('KCB_RTGS_Confirmation_Slip.jpg')).toBeInTheDocument()
    expect(screen.getAllByText(/\[OCR VERIFIED\]/)).toHaveLength(2)
  })
})
