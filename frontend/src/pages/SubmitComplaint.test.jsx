import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SubmitComplaint from '@/pages/SubmitComplaint'
import { LanguageProvider } from '@/context/LanguageContext'
import { createComplaint } from '@/api/complaints.jsx'
import { uploadDocument } from '@/api/documents.jsx'

vi.mock('@/api/complaints.jsx', () => ({
  createComplaint: vi.fn(),
}))

vi.mock('@/api/documents.jsx', () => ({
  uploadDocument: vi.fn(),
}))

function renderForm() {
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <SubmitComplaint />
      </LanguageProvider>
    </MemoryRouter>,
  )
}

function clickButton(name, index = 0) {
  fireEvent.click(screen.getAllByRole('button', { name })[index])
}

async function completeRequiredSteps({ attachEvidence = false } = {}) {
  fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Jane Wanjiku' } })
  fireEvent.change(screen.getByLabelText(/Phone number/i), { target: { value: '+254712345678' } })
  fireEvent.change(screen.getByLabelText(/County/i), { target: { value: 'Nairobi' } })
  clickButton('Continue')

  fireEvent.change(screen.getByLabelText(/Advocate name/i), { target: { value: 'John Kamau' } })
  fireEvent.change(screen.getByLabelText(/Law firm/i), { target: { value: 'Kamau & Associates' } })
  fireEvent.change(screen.getByLabelText(/Advocate LSK practising number/i), { target: { value: 'P.001/01234' } })
  fireEvent.change(screen.getByLabelText(/Dispute category/i), { target: { value: 'Withholding client funds' } })
  fireEvent.change(screen.getByLabelText(/Disputed amount/i), { target: { value: '1450000.00' } })
  fireEvent.change(screen.getByLabelText(/Date of incident/i), { target: { value: '2026-07-14' } })
  fireEvent.change(screen.getByLabelText(/What happened/i), {
    target: { value: 'The advocate received the client funds and has not transferred them despite repeated written requests.' },
  })
  clickButton('Continue')

  if (attachEvidence) {
    const file = new File(['supporting evidence'], 'receipt.pdf', { type: 'application/pdf' })
    fireEvent.change(screen.getByLabelText('Files', { selector: 'input[type="file"]' }), { target: { files: [file] } })
    clickButton('Continue')
    return file
  }

  clickButton('Continue')
  return null
}

beforeEach(() => {
  vi.clearAllMocks()
  createComplaint.mockResolvedValue({
    id: 'complaint-123',
    reference: 'ACC-2026-0419',
    status: 'submitted',
    createdAt: '2026-12-06T10:00:00Z',
  })
  uploadDocument.mockResolvedValue({ id: 'document-123' })
})

describe('responsive complaint intake', () => {
  it('submits the original complaint fields using the API contract names', async () => {
    renderForm()
    await completeRequiredSteps()

    fireEvent.click(screen.getByRole('checkbox'))
    clickButton('Submit Complaint')

    await waitFor(() => expect(createComplaint).toHaveBeenCalledTimes(1))
    expect(createComplaint).toHaveBeenCalledWith(expect.objectContaining({
      complainantName: 'Jane Wanjiku',
      complainantPhone: '+254712345678',
      complainantCounty: 'Nairobi',
      advocateName: 'John Kamau',
      advocateFirm: 'Kamau & Associates',
      advocateLskNumber: 'P.001/01234',
      disputeCategory: 'Withholding client funds',
      incidentDate: '2026-07-14',
      incidentSummary: expect.stringContaining('received the client funds'),
      claimedAmount: '1450000.00',
      currency: 'KES',
    }))
    expect(screen.getByText('ACC-2026-0419')).toBeInTheDocument()
  })

  it('uploads retained File objects after the complaint is created', async () => {
    renderForm()
    const file = await completeRequiredSteps({ attachEvidence: true })

    fireEvent.click(screen.getByRole('checkbox'))
    clickButton('Submit Complaint')

    await waitFor(() => expect(uploadDocument).toHaveBeenCalledWith('complaint-123', file))
  })

  it('does not create a complaint when required details are missing', async () => {
    renderForm()
    clickButton('Continue')

    expect(createComplaint).not.toHaveBeenCalled()
    expect(screen.getByText('This field is required.')).toBeInTheDocument()
  })
})
