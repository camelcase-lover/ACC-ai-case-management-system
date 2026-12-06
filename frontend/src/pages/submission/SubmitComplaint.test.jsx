import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SubmitComplaint from '@/pages/submission/SubmitComplaint'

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

    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/County/i)).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /02\. Advocate & Incident/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /03\. Evidence/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /04\. Review/i })).toBeInTheDocument()
  })

  it('renders advocate fields when Advocate & Incident tab is clicked', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole('tab', { name: /02\. Advocate & Incident/i }))
    expect(screen.getByLabelText(/Advocate Full Name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Law Firm Name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/LSK Practicing Number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Dispute Category/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Disputed Amount \(KES\)/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Date of Incident/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Chronological Account of Events/i)).toBeInTheDocument()
  })

  it('starts with empty form fields', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    expect(screen.getByLabelText(/Full Name/i)).toHaveValue('')
    expect(screen.getByLabelText(/Phone Number/i)).toHaveValue('')
    expect(screen.getByLabelText(/Email Address/i)).toHaveValue('')
    expect(screen.getByLabelText(/County/i)).toHaveValue('')
  })

  it('switches between complaint, evidence, and review tabs', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    // Start on complainant step - complainant fields visible
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument()

    // Click Evidence tab
    fireEvent.click(screen.getByRole('tab', { name: /03\. Evidence/i }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/AI Completeness Check:/)).toBeInTheDocument()

    // Click Review tab
    fireEvent.click(screen.getByRole('tab', { name: /04\. Review/i }))
    expect(screen.getByRole('button', { name: /Save Draft/i })).toBeInTheDocument()
  })

  it('shows an AI completeness check alert on Evidence tab', () => {
    render(
      <MemoryRouter>
        <SubmitComplaint />
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole('tab', { name: /03\. Evidence/i }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/AI Completeness Check:/)).toBeInTheDocument()
  })
})
