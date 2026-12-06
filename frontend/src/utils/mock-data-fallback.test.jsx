import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '@/pages/acc-officer/Dashboard'

vi.mock('@/api/cases.jsx', () => ({
  listComplaints: vi.fn(),
}))

import { listComplaints } from '@/api/cases.jsx'
const mockListComplaints = vi.mocked(listComplaints)

const mockQueueItems = [
  {
    id: 'ACC-2026-0419',
    reference: 'ACC-2026-0419',
    complainantName: 'David Mwangi Kamau',
    advocateName: 'Adv. Kelvin Ochieng Otieno',
    primaryCategory: 'Withholding Client Funds',
    confidence: 0.94,
    claimedAmount: '1450000',
    currency: 'KES',
    slaDueAt: '2026-12-06T17:00:00Z',
    status: 'investigation',
    severity: 'HIGH',
  },
]

beforeEach(() => {
  mockListComplaints.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Dashboard uses API client (no mock data fallback)', () => {
  it('fetches complaints from the API client', async () => {
    mockListComplaints.mockResolvedValue({ items: mockQueueItems, limit: 20, offset: 0, total: 1 })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('ACC-2026-0419')).toBeInTheDocument()
    })
    expect(mockListComplaints).toHaveBeenCalled()
  })

  it('shows empty state when API returns no items', async () => {
    mockListComplaints.mockResolvedValue({ items: [], limit: 20, offset: 0, total: 0 })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('No cases found')).toBeInTheDocument()
    })
  })

  it('does not render mock case data when API fails', async () => {
    mockListComplaints.mockRejectedValue(new Error('API error'))

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/API error/)).toBeInTheDocument()
    })
    expect(screen.queryByText('ACC-2026-0419')).not.toBeInTheDocument()
  })
})
