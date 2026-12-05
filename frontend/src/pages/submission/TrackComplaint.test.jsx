import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TrackComplaint from '@/pages/submission/TrackComplaint'
import { CASE_STATUSES } from '@/utils/constant'
import { ApiError } from '@/api/client.jsx'

vi.mock('@/api/complaints.jsx', () => ({
  trackComplaint: vi.fn(),
}))
vi.mock('@/api/documents.jsx', () => ({
  uploadDocument: vi.fn(),
}))

import { trackComplaint } from '@/api/complaints.jsx'
import { uploadDocument } from '@/api/documents.jsx'

const mockTrackComplaint = vi.mocked(trackComplaint)
const mockUploadDocument = vi.mocked(uploadDocument)

const mockTrackingResponse = {
  reference: 'ACC-2026-0419',
  status: 'investigation',
  advocateName: 'Adv. Kelvin Ochieng Otieno',
  disputeCategory: 'Withholding Client Funds',
  assignedOfficer: 'Grace Wanjiku',
  submittedAt: '2026-11-28T09:14:00Z',
  progress: CASE_STATUSES.map((s, idx) => ({
    stage: s.key,
    completed: idx < 2,
    active: s.key === 'investigation',
  })),
  actionRequested: {
    heading: 'Additional Document Requested',
    message: 'Attach your signed retainer or fee agreement to verify agreed legal fee deductions.',
  },
}

beforeEach(() => {
  mockTrackComplaint.mockReset()
  mockUploadDocument.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('TrackComplaint.jsx', () => {
  it('renders the tracking lookup form', () => {
    render(
      <MemoryRouter>
        <TrackComplaint />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /Track Your Complaint/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/Case Reference Number/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Lookup Case/i })).toBeInTheDocument()
  })

  it('shows "no case found" when API returns 404', async () => {
    const err = new ApiError(404, 'NOT_FOUND', 'Case not found')
    mockTrackComplaint.mockRejectedValue(err)

    render(
      <MemoryRouter>
        <TrackComplaint />
      </MemoryRouter>
    )

    const input = screen.getByLabelText(/Case Reference Number/i)
    const form = input.closest('form')
    fireEvent.change(input, {
      target: { value: 'NONEXISTENT' },
    })
    fireEvent.submit(form)

    await waitFor(() => {
      expect(screen.getByText(/No case found matching reference/)).toBeInTheDocument()
    })
  })

  it('displays case summary when a valid reference is entered via URL param', async () => {
    mockTrackComplaint.mockResolvedValue(mockTrackingResponse)

    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/ACC-2026-0419/)).toBeInTheDocument()
    })
    expect(screen.getByText(/Kelvin Ochieng Otieno/)).toBeInTheDocument()
  })

  it('shows the case progress timeline with all stages', async () => {
    mockTrackComplaint.mockResolvedValue(mockTrackingResponse)

    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Case Progress/i })).toBeInTheDocument()
    })
    CASE_STATUSES.forEach((stage) => {
      expect(screen.getByText(stage.label)).toBeInTheDocument()
    })
  })

  it('displays the correct current stage as active', async () => {
    mockTrackComplaint.mockResolvedValue(mockTrackingResponse)

    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/Under Investigation/i)).toBeInTheDocument()
    })
    expect(screen.getAllByText(/investigation/i)).toHaveLength(2)
  })

  it('shows an action-requested section with document upload', async () => {
    mockTrackComplaint.mockResolvedValue(mockTrackingResponse)

    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Upload Document/i })).toBeInTheDocument()
    })
  })
})
