import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Cases from '@/pages/acc-officer/Cases'
import { MOCK_CASES } from '@/utils/constant'

describe('Cases.jsx', () => {
  it('renders the active cases table', () => {
    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /Active Cases/i })).toBeInTheDocument()
  })

  it('renders all active case rows with category and severity', () => {
    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    MOCK_CASES.forEach((c) => {
      expect(screen.getByText(c.id)).toBeInTheDocument()
      expect(screen.getByText(c.aiClassification.primaryCategory)).toBeInTheDocument()
      expect(screen.getByText(c.claimAmountKes.toLocaleString())).toBeInTheDocument()
      expect(screen.getByText(c.severity)).toBeInTheDocument()
    })
  })

  it('has a search input', () => {
    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    expect(screen.getByPlaceholderText(/Search case ID or advocate/i)).toBeInTheDocument()
  })

  it('has Open links to case workspaces', () => {
    render(
      <MemoryRouter>
        <Cases />
      </MemoryRouter>
    )

    expect(screen.getAllByRole('link', { name: /Open →/i })).toHaveLength(MOCK_CASES.length)
  })
})
