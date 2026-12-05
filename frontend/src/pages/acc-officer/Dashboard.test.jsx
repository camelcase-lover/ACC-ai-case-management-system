import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '@/pages/acc-officer/Dashboard'
import { OFFICER_KPIS, MOCK_CASES } from '@/utils/constant'

describe('Dashboard.jsx', () => {
  it('renders the dashboard with KPI cards', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /Case Triage & Overview/i })).toBeInTheDocument()

    OFFICER_KPIS.forEach((kpi) => {
      expect(screen.getByText(kpi.label)).toBeInTheDocument()
      expect(screen.getByText(String(kpi.value))).toBeInTheDocument()
    })
  })

  it('renders the triage table with case rows', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    MOCK_CASES.forEach((c) => {
      expect(screen.getByText(c.id)).toBeInTheDocument()
      expect(screen.getByText(c.claimAmountKes.toLocaleString())).toBeInTheDocument()
      // Complainant and advocate are combined as "Name vs. Name"
      expect(screen.getByText(new RegExp(`${c.complainant.fullName} vs\\. ${c.advocate.fullName}`))).toBeInTheDocument()
    })
  })

  it('has search input and severity filter tabs', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(screen.getByPlaceholderText(/Search case ID or advocate/i)).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /All/ })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /High Severity/ })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Awaiting Info/ })).toBeInTheDocument()
  })

  it('has Open links to case workspaces', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(screen.getAllByRole('link', { name: /Open →/i })).toHaveLength(MOCK_CASES.length)
  })
})
