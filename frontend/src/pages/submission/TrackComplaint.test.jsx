import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TrackComplaint from '@/pages/submission/TrackComplaint'
import { MOCK_CASES, CASE_STATUSES } from '@/utils/constant'

vi.mock('@/api/complaints.jsx', () => ({
  trackComplaint: vi.fn(),
}))

beforeEach(() => {
  vi.clearAllMocks()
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

  it('shows "no case found" when no match', () => {
    render(
      <MemoryRouter>
        <TrackComplaint />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(/Case Reference Number/i), {
      target: { value: 'NONEXISTENT' },
    })
    fireEvent.submit(screen.getByRole('button', { name: /Lookup Case/i }).closest('form'))

    expect(screen.getByText(/No case found matching reference/)).toBeInTheDocument()
  })

  it('displays case summary when a valid reference is entered via URL param', () => {
    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    expect(screen.getByText('ACC-2026-0419')).toBeInTheDocument()
    expect(screen.getByText(/Kelvin Ochieng Otieno/)).toBeInTheDocument()
    expect(screen.getByText(/Grace Wanjiku/)).toBeInTheDocument()
  })

  it('shows the case progress timeline with all stages', () => {
    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /Case Progress/i })).toBeInTheDocument()
    CASE_STATUSES.forEach((stage) => {
      expect(screen.getByText(stage.label)).toBeInTheDocument()
    })
  })

  it('displays the correct current stage as active', () => {
    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    // ACC-2026-0419 has status "investigation"
    expect(screen.getAllByText(/investigation/i)).toHaveLength(2)
  })

  it('shows an action-requested section with document upload', () => {
    render(
      <MemoryRouter initialEntries={['/track?id=ACC-2026-0419']}>
        <TrackComplaint />
      </MemoryRouter>
    )

    expect(screen.getByRole('button', { name: /Upload Document/i })).toBeInTheDocument()
  })
})
