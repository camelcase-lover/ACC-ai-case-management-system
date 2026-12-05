import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Cases from '@/pages/acc-officer/Cases'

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
    aiClassification: { primaryCategory: 'Withholding Client Funds' },
    claimedAmount: 1450000,
    currency: 'KES',
    severity: 'HIGH',
    status: 'investigation',
  },
  {
    id: 'ACC-2026-0422',
    reference: 'ACC-2026-0422',
    complainantName: 'Amina Hassan Mohamed',
    advocateName: 'Adv. Peter Mutua Nzioka',
    aiClassification: { primaryCategory: 'Professional Negligence / Delay' },
    claimedAmount: 180000,
    currency: 'KES',
    severity: 'MEDIUM',
    status: 'awaiting_info',
  },
]

beforeEach(() => {
  mockListComplaints.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Cases.jsx', () => {
  it('renders the active cases table', async () => {
    mockListComplaints.mockResolvedValue({ items: [], limit: 20, offset: 0, total: 0 })

    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Active Cases/i })).toBeInTheDocument()
    })
  })

  it('renders all active case rows with category and severity', async () => {
    mockListComplaints.mockResolvedValue({ items: mockQueueItems, limit: 20, offset: 0, total: 2 })

    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('ACC-2026-0419')).toBeInTheDocument()
    })
    expect(screen.getByText('Withholding Client Funds')).toBeInTheDocument()
    expect(screen.getByText('1,450,000')).toBeInTheDocument()
    expect(screen.getByText('HIGH')).toBeInTheDocument()
    expect(screen.getByText(/David Mwangi Kamau/)).toBeInTheDocument()
    expect(screen.getByText(/Kelvin Ochieng Otieno/)).toBeInTheDocument()
  })

  it('has a search input', () => {
    mockListComplaints.mockResolvedValue({ items: [], limit: 20, offset: 0, total: 0 })

    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    expect(screen.getByPlaceholderText(/Search case ID or advocate/i)).toBeInTheDocument()
  })

  it('has Open links to case workspaces', async () => {
    mockListComplaints.mockResolvedValue({ items: mockQueueItems, limit: 20, offset: 0, total: 2 })

    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Open →/i })).toHaveLength(2)
    })
  })
})
