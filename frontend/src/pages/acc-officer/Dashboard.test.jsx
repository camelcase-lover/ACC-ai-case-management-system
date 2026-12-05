import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '@/pages/acc-officer/Dashboard'
import { OFFICER_KPIS } from '@/utils/constant'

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
  {
    id: 'ACC-2026-0422',
    reference: 'ACC-2026-0422',
    complainantName: 'Amina Hassan Mohamed',
    advocateName: 'Adv. Peter Mutua Nzioka',
    primaryCategory: 'Professional Negligence / Delay',
    confidence: 0.88,
    claimedAmount: '180000',
    currency: 'KES',
    slaDueAt: '2026-12-09T17:00:00Z',
    status: 'awaiting_info',
    severity: 'MEDIUM',
  },
]

beforeEach(() => {
  mockListComplaints.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Dashboard.jsx', () => {
  it('renders the dashboard with KPI cards', async () => {
    mockListComplaints.mockResolvedValue({ items: [], limit: 20, offset: 0, total: 0 })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Case Triage & Overview/i })).toBeInTheDocument()
    })

    OFFICER_KPIS.forEach((kpi) => {
      expect(screen.getByText(kpi.label)).toBeInTheDocument()
      expect(screen.getByText(String(kpi.value))).toBeInTheDocument()
    })
  })

  it('renders the triage table with case rows', async () => {
    mockListComplaints.mockResolvedValue({ items: mockQueueItems, limit: 20, offset: 0, total: 2 })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('ACC-2026-0419')).toBeInTheDocument()
    })
    expect(screen.getByText('1450000')).toBeInTheDocument()
    expect(screen.getByText(/David Mwangi Kamau/)).toBeInTheDocument()
    expect(screen.getByText(/Kelvin Ochieng Otieno/)).toBeInTheDocument()
  })

  it('has search input and severity filter tabs', async () => {
    mockListComplaints.mockResolvedValue({ items: [], limit: 20, offset: 0, total: 0 })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Search case ID or advocate/i)).toBeInTheDocument()
    })
    expect(screen.getByRole('tab', { name: /All/ })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /High Severity/ })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Awaiting Info/ })).toBeInTheDocument()
  })

  it('has Open links to case workspaces', async () => {
    mockListComplaints.mockResolvedValue({ items: mockQueueItems, limit: 20, offset: 0, total: 2 })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Open →/i })).toHaveLength(2)
    })
  })
})
