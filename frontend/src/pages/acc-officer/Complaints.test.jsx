import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Complaints from '@/pages/acc-officer/Complaints'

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
    claimedAmount: '1450000',
    currency: 'KES',
    status: 'investigation',
  },
  {
    id: 'ACC-2026-0422',
    reference: 'ACC-2026-0422',
    complainantName: 'Amina Hassan Mohamed',
    advocateName: 'Adv. Peter Mutua Nzioka',
    claimedAmount: '180000',
    currency: 'KES',
    status: 'awaiting_info',
  },
]

beforeEach(() => {
  mockListComplaints.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Complaints.jsx', () => {
  it('renders the complaints queue table', async () => {
    mockListComplaints.mockResolvedValue({ items: [], limit: 20, offset: 0, total: 0 })

    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Complaints Queue/i })).toBeInTheDocument()
    })
  })

  it('renders all complaint rows', async () => {
    mockListComplaints.mockResolvedValue({ items: mockQueueItems, limit: 20, offset: 0, total: 2 })

    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('ACC-2026-0419')).toBeInTheDocument()
    })
    expect(screen.getByText(/David Mwangi Kamau/)).toBeInTheDocument()
    expect(screen.getByText(/Kelvin Ochieng Otieno/)).toBeInTheDocument()
    expect(screen.getByText('1450000')).toBeInTheDocument()
  })

  it('has a search input', () => {
    mockListComplaints.mockResolvedValue({ items: [], limit: 20, offset: 0, total: 0 })

    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    expect(screen.getByPlaceholderText(/Search case ID or advocate/i)).toBeInTheDocument()
  })

  it('has Open links to case workspaces', async () => {
    mockListComplaints.mockResolvedValue({ items: mockQueueItems, limit: 20, offset: 0, total: 2 })

    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Open →/i })).toHaveLength(2)
    })
  })
})
