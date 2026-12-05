import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Complaints from '@/pages/acc-officer/Complaints'
import { MOCK_CASES } from '@/utils/constant'

describe('Complaints.jsx', () => {
  it('renders the complaints queue table', () => {
    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /Complaints Queue/i })).toBeInTheDocument()
  })

  it('renders all complaint rows', () => {
    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    MOCK_CASES.forEach((c) => {
      expect(screen.getByText(c.id)).toBeInTheDocument()
      expect(screen.getByText(c.complainant.fullName)).toBeInTheDocument()
      expect(screen.getByText(c.advocate.fullName)).toBeInTheDocument()
      expect(screen.getByText(c.claimAmountKes.toLocaleString())).toBeInTheDocument()
    })
  })

  it('has a search input', () => {
    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    expect(screen.getByPlaceholderText(/Search case ID or advocate/i)).toBeInTheDocument()
  })

  it('has Open links to case workspaces', () => {
    render(
      <MemoryRouter>
        <Complaints />
      </MemoryRouter>
    )

    expect(screen.getAllByRole('link', { name: /Open →/i })).toHaveLength(MOCK_CASES.length)
  })
})
